from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
import os

app = FastAPI(title="CitySync Command Model Server", version="7.1")

# Enable CORS for frontend API calls
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load compiled model bundle
MODEL_PATH = os.path.join(os.path.dirname(__file__), "citysync_v7.pkl")
bundle = None

try:
    if os.path.exists(MODEL_PATH):
        bundle = joblib.load(MODEL_PATH)
        print("ML Model bundle loaded successfully from", MODEL_PATH)
    else:
        print(f"Warning: Model bundle not found at {MODEL_PATH}. Prediction requests will fail.")
except Exception as e:
    print(f"Error loading model bundle: {e}")

class PredictionRequest(BaseModel):
    latitude: float
    longitude: float
    corridor: str
    event_type: str
    event_cause: str
    veh_type: str
    requires_road_closure: int
    priority: str
    junction: str
    police_station: str
    zone: str
    hour: int
    day_of_week: int

def assign_bucket(h):
    if not bundle:
        if h < 1: return 'Short'
        elif h < 6: return 'Medium'
        elif h < 24: return 'Long'
        else: return 'Extended'
        
    bounds = bundle['bucket_bounds']
    labels = bundle['bucket_labels']
    for i in range(len(bounds) - 1):
        if h < bounds[i+1]:
            return labels[i]
    return labels[-1]

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "model_loaded": bundle is not None}

@app.post("/api/predict")
def predict_clearance(req: PredictionRequest):
    if not bundle:
        raise HTTPException(status_code=503, detail="Model bundle not loaded on server.")
        
    try:
        # 1. Base time features from request
        now = pd.Timestamp.now(tz='Asia/Kolkata')
        hour = req.hour
        dow = req.day_of_week
        
        # 2. Cyclic features
        hour_sin = np.sin(2 * np.pi * hour / 24)
        hour_cos = np.cos(2 * np.pi * hour / 24)
        dow_sin = np.sin(2 * np.pi * dow / 7)
        dow_cos = np.cos(2 * np.pi * dow / 7)
        month_sin = np.sin(2 * np.pi * now.month / 12)
        month_cos = np.cos(2 * np.pi * now.month / 12)
        
        # 3. K-Means micro-zone assignment
        micro_zone = str(bundle['kmeans'].predict([[req.latitude, req.longitude]])[0])
        
        # 4. Group vehicle types
        v = req.veh_type.lower().strip()
        if any(x in v for x in ['bmtc', 'ksrtc', 'private_bus', 'bus']):
            veh_grouped = 'bus'
        elif any(x in v for x in ['heavy', 'truck', 'lorry']):
            veh_grouped = 'heavy_commercial'
        elif any(x in v for x in ['lcv', 'loader', 'mini']):
            veh_grouped = 'lcv'
        elif any(x in v for x in ['car', 'auto', 'taxi', 'two', 'bike']):
            veh_grouped = 'private_vehicle'
        else:
            veh_grouped = 'Unknown'

        # 5. Lookups and interactions
        fallback = bundle['global_fallback']
        corridor_risk = bundle['corridor_risk_map'].get(req.corridor, fallback)
        cause_risk = bundle['cause_risk_map'].get(req.event_cause, fallback)
        corr_density = bundle['corridor_density_map'].get(req.corridor, 0.0)
        
        vb_junc_risk = 0.0
        if req.event_cause == 'vehicle_breakdown':
            vb_junc_risk = bundle['vb_junc_risk_map'].get(req.junction, fallback)
            
        risk_x_closure = cause_risk * (1.0 + float(req.requires_road_closure) * 0.68)
        cause_closure = f"{req.event_cause}_{req.requires_road_closure}"
        cause_priority = f"{req.event_cause}_{req.priority}"

        # Rolling counts (simulating telemetry from database window)
        events_1h, events_3h, events_6h = 1, 2, 4

        # Assemble features dataframe
        input_data = pd.DataFrame([{
            'event_type': req.event_type,
            'event_cause': req.event_cause,
            'corridor': req.corridor,
            'priority': req.priority,
            'requires_road_closure': str(req.requires_road_closure),
            'veh_grouped': veh_grouped,
            'zone': req.zone,
            'police_station': req.police_station,
            'micro_zone': micro_zone,
            'cause_closure': cause_closure,
            'cause_priority': cause_priority,
            'hour': hour,
            'day_of_week': dow,
            'month': now.month,
            'day_of_month': now.day,
            'week_of_year': int(now.isocalendar()[1]),
            'is_weekend': 1 if dow >= 5 else 0,
            'is_night': 1 if hour in bundle.get('night_hours', [19,20,21,22,23,0,1,2,3]) else 0,
            'is_predawn': 1 if hour in bundle.get('predawn_hours', [4,5,6,7]) else 0,
            'hour_sin': hour_sin, 'hour_cos': hour_cos,
            'dow_sin': dow_sin, 'dow_cos': dow_cos,
            'month_sin': month_sin, 'month_cos': month_cos,
            'corridor_risk': corridor_risk,
            'cause_risk': cause_risk,
            'corridor_density': corr_density,
            'risk_x_closure': risk_x_closure,
            'vb_junction_risk': vb_junc_risk,
            'events_1h': events_1h, 'events_3h': events_3h, 'events_6h': events_6h
        }])

        # Handle categoricals casting
        for col in bundle['cat_features']:
            input_data[col] = input_data[col].astype('category')
            # Handle unseen categories
            known = bundle['known_categories'][col]
            if input_data[col].iloc[0] not in known:
                input_data[col] = 'Other'
                input_data[col] = input_data[col].astype('category')

        # Predict log bounds
        models = bundle['models']
        p_lo = np.expm1(models['lower'].predict(input_data[bundle['features']]))[0]
        p_med = np.expm1(models['median'].predict(input_data[bundle['features']]))[0]
        p_hi = np.expm1(models['upper'].predict(input_data[bundle['features']]))[0]

        # Crossing protection and floors
        p_lo = max(0.0, min(p_lo, p_med))
        p_hi = max(0.0, max(p_hi, p_med))
        p_med = max(0.0, p_med)

        # Convert to minutes for standard operational readouts
        lo_min = round(p_lo * 60, 1)
        med_min = round(p_med * 60, 1)
        hi_min = round(p_hi * 60, 1)

        # Soft classification
        b_lo, b_med, b_hi = assign_bucket(p_lo), assign_bucket(p_med), assign_bucket(p_hi)
        idx_lo = bundle['bucket_labels'].index(b_lo)
        idx_med = bundle['bucket_labels'].index(b_med)
        idx_hi = bundle['bucket_labels'].index(b_hi)
        full_span = idx_hi - idx_lo

        baseline = max(p_med, 0.25)
        relative_width = (p_hi - p_lo) / baseline

        if full_span == 0 and relative_width < 1.5:
            confidence = "High"
        elif full_span <= 1 and relative_width < 4.0:
            confidence = "Moderate"
        else:
            confidence = "Low"

        confidence_score = max(20, round(100 - min(relative_width * 20, 80)))
        alt = b_hi if full_span > 0 else None

        # Urgency Rating
        sev_pts = [10, 30, 60, 90][idx_med]
        ceiling = bundle['bucket_bounds'][min(idx_med + 1, len(bundle['bucket_bounds']) - 1)]
        spread_r = min(p_hi / max(ceiling, 0.01), 2.0)
        spread = spread_r * 12.5
        if req.requires_road_closure:
            spread = min(spread * 1.3, 25.0)
        recurrence_pts = corr_density * 20.0
        cause_pts = min(cause_risk / 4.28, 1.0) * 15.0
        
        urgency_score = min(100.0, max(0.0, sev_pts + spread + recurrence_pts + cause_pts))
        
        urgency_tier = 'LOW'
        for t, threshold in bundle['urgency_tiers'].items():
            if urgency_score >= threshold:
                urgency_tier = t
                break

        return {
            "p_lo_mins": lo_min,
            "p_med_mins": med_min,
            "p_hi_mins": hi_min,
            "classification": {
                "severity": b_med,
                "alt": alt,
                "confidence": confidence,
                "confidence_score": confidence_score,
                "urgency_score": round(urgency_score, 1),
                "urgency_tier": urgency_tier
            },
            "urgency_breakdown": {
                "severity_pts": round(sev_pts, 1),
                "spread_pts": round(spread, 1),
                "recurrence_pts": round(recurrence_pts, 1),
                "cause_pts": round(cause_pts, 1)
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
