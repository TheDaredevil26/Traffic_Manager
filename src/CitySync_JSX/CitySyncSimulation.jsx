import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from "react-leaflet";
import L from "leaflet";
import toast, { Toaster } from "react-hot-toast";
import {
  Moon,
  Sun,
  ChevronDown,
  Sparkles,
  Timer,
  Siren,
  TrafficCone,
  Users,
  Route,
  Clock3,
  Building2,
  Settings,
  Cpu
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import './index.css';

// --- Constants & Data ---
const EVENT_TYPES = [
  "Major Accident",
  "Stadium Exit Surge",
  "VIP Convoy Movement",
  "Flooded Underpass",
  "Political Rally / Protest",
  "Religious Procession",
  "Road Cave-in / Construction",
  "Severe Tree Fall",
  "Pothole Maintenance Gridlock",
  "Heavy Vehicle Breakdown"
];

const CORRIDORS = [
  "Silk Board",
  "Outer Ring Road",
  "Hebbal Flyover",
  "Bannerghata Road",
  "Hosur Road",
  "Tumkur Road",
  "Mysore Road",
  "Old Airport Road",
  "Magadi Road",
  "Old Madras Road"
];

const CORRIDOR_DATA = {
  "Silk Board": {
    center: [12.9177, 77.6233],
    zoom: 14,
    jurisdiction: "Metro Traffic Control",
    baseClearance: 110,
    staticMarkers: [
      { pos: [12.9230, 77.6250], name: "HSR Layout Feeder" },
      { pos: [12.9140, 77.6180], name: "Madiwala Underpass Queue" },
      { pos: [12.9100, 77.6280], name: "Bommanahalli Entry Backlog" },
    ],
    affectedPath: [
      [12.9260, 77.6201],
      [12.9220, 77.6215],
      [12.9177, 77.6233],
      [12.9110, 77.6265],
      [12.9060, 77.6290]
    ],
    reroutingPath: [
      [12.9260, 77.6201],
      [12.9280, 77.6320],
      [12.9200, 77.6360],
      [12.9100, 77.6370],
      [12.9060, 77.6290]
    ]
  },
  "Outer Ring Road": {
    center: [12.9352, 77.6146],
    zoom: 14,
    jurisdiction: "City Mobility Command",
    baseClearance: 85,
    staticMarkers: [
      { pos: [12.9380, 77.6190], name: "Bellandur Flyover Merge" },
      { pos: [12.9310, 77.6090], name: "Sarjapur Road Junction Queue" },
      { pos: [12.9420, 77.6120], name: "Kadubeesanahalli Slip Road" },
    ],
    affectedPath: [
      [12.9450, 77.6220],
      [12.9400, 77.6180],
      [12.9352, 77.6146],
      [12.9300, 77.6110],
      [12.9250, 77.6075]
    ],
    reroutingPath: [
      [12.9450, 77.6220],
      [12.9420, 77.6350],
      [12.9320, 77.6300],
      [12.9270, 77.6200],
      [12.9250, 77.6075]
    ]
  },
  "Hebbal Flyover": {
    center: [13.0354, 77.5988],
    zoom: 14,
    jurisdiction: "Transit + Airport Ops",
    baseClearance: 130,
    staticMarkers: [
      { pos: [13.0390, 77.6030], name: "Manyata Gate Merge" },
      { pos: [13.0300, 77.5920], name: "RT Nagar Feeder Backlog" },
      { pos: [13.0420, 77.5950], name: "Kempapura Flyover Bottleneck" },
    ],
    affectedPath: [
      [13.0450, 77.5960],
      [13.0400, 77.5975],
      [13.0354, 77.5988],
      [13.0300, 77.6002],
      [13.0250, 77.6015]
    ],
    reroutingPath: [
      [13.0450, 77.5960],
      [13.0480, 77.5850],
      [13.0380, 77.5800],
      [13.0280, 77.5880],
      [13.0250, 77.6015]
    ]
  },
  "Bannerghata Road": {
    center: [12.9077, 77.6006],
    zoom: 14,
    jurisdiction: "South Sector Control",
    baseClearance: 90,
    staticMarkers: [
      { pos: [12.9150, 77.5980], name: "JD Mara Junction Queue" },
      { pos: [12.8980, 77.6010], name: "Arakere Junction Slip Road" },
    ],
    affectedPath: [
      [12.9180, 77.5990],
      [12.9130, 77.6000],
      [12.9077, 77.6006],
      [12.9020, 77.6015],
      [12.8950, 77.6030]
    ],
    reroutingPath: [
      [12.9180, 77.5990],
      [12.9150, 77.5880],
      [12.9050, 77.5870],
      [12.8980, 77.5920],
      [12.8950, 77.6030]
    ]
  },
  "Hosur Road": {
    center: [12.9071, 77.6286],
    zoom: 14,
    jurisdiction: "Southeast Transit Hub",
    baseClearance: 105,
    staticMarkers: [
      { pos: [12.9000, 77.6320], name: "Singasandra Elevated Entry" },
      { pos: [12.9130, 77.6250], name: "Bommanahalli Grid" },
    ],
    affectedPath: [
      [12.9180, 77.6220],
      [12.9125, 77.6255],
      [12.9071, 77.6286],
      [12.9010, 77.6320],
      [12.8950, 77.6355]
    ],
    reroutingPath: [
      [12.9180, 77.6220],
      [12.9230, 77.6350],
      [12.9150, 77.6450],
      [12.9000, 77.6480],
      [12.8950, 77.6355]
    ]
  },
  "Tumkur Road": {
    center: [13.0400, 77.5181],
    zoom: 14,
    jurisdiction: "West Gate Traffic Ops",
    baseClearance: 115,
    staticMarkers: [
      { pos: [13.0450, 77.5250], name: "Peenya Industrial Cross" },
      { pos: [13.0310, 77.5350], name: "Gorguntepalya Junction Queue" },
    ],
    affectedPath: [
      [13.0500, 77.5100],
      [13.0450, 77.5140],
      [13.0400, 77.5181],
      [13.0350, 77.5220],
      [13.0300, 77.5260]
    ],
    reroutingPath: [
      [13.0500, 77.5100],
      [13.0580, 77.5200],
      [13.0500, 77.5350],
      [13.0360, 77.5340],
      [13.0300, 77.5260]
    ]
  },
  "Mysore Road": {
    center: [12.9446, 77.5274],
    zoom: 14,
    jurisdiction: "Southwest Corridors Command",
    baseClearance: 95,
    staticMarkers: [
      { pos: [12.9400, 77.5200], name: "Nayandahalli Ring Junction" },
      { pos: [12.9520, 77.5350], name: "Pantarapalya Merging Lane" },
    ],
    affectedPath: [
      [12.9550, 77.5350],
      [12.9500, 77.5310],
      [12.9446, 77.5274],
      [12.9390, 77.5220],
      [12.9350, 77.5180]
    ],
    reroutingPath: [
      [12.9550, 77.5350],
      [12.9480, 77.5450],
      [12.9380, 77.5400],
      [12.9330, 77.5280],
      [12.9350, 77.5180]
    ]
  },
  "Old Airport Road": {
    center: [12.9613, 77.6642],
    zoom: 14,
    jurisdiction: "East Corridor Command",
    baseClearance: 80,
    staticMarkers: [
      { pos: [12.9600, 77.6580], name: "Domlur Flyover Exit" },
      { pos: [12.9630, 77.6720], name: "ISRO Junction Bottleneck" },
    ],
    affectedPath: [
      [12.9640, 77.6500],
      [12.9625, 77.6580],
      [12.9613, 77.6642],
      [12.9600, 77.6720],
      [12.9590, 77.6800]
    ],
    reroutingPath: [
      [12.9640, 77.6500],
      [12.9730, 77.6550],
      [12.9720, 77.6680],
      [12.9680, 77.6750],
      [12.9590, 77.6800]
    ]
  },
  "Magadi Road": {
    center: [12.9839, 77.5286],
    zoom: 14,
    jurisdiction: "West Sector Transit",
    baseClearance: 75,
    staticMarkers: [
      { pos: [12.9870, 77.5320], name: "Kamakshipalya Junction" },
      { pos: [12.9790, 77.5200], name: "Magadi Road Outer Gate" },
    ],
    affectedPath: [
      [12.9900, 77.5200],
      [12.9870, 77.5240],
      [12.9839, 77.5286],
      [12.9800, 77.5340],
      [12.9750, 77.5400]
    ],
    reroutingPath: [
      [12.9900, 77.5200],
      [12.9950, 77.5320],
      [12.9880, 77.5380],
      [12.9810, 77.5420],
      [12.9750, 77.5400]
    ]
  },
  "Old Madras Road": {
    center: [12.9753, 77.6257],
    zoom: 14,
    jurisdiction: "Northeast Corridor Guard",
    baseClearance: 100,
    staticMarkers: [
      { pos: [12.9790, 77.6320], name: "Indiranagar Metro Backpressure" },
      { pos: [12.9720, 77.6180], name: "Halasuru Lake Feeder Loop" },
    ],
    affectedPath: [
      [12.9780, 77.6150],
      [12.9765, 77.6200],
      [12.9753, 77.6257],
      [12.9735, 77.6320],
      [12.9720, 77.6400]
    ],
    reroutingPath: [
      [12.9780, 77.6150],
      [12.9870, 77.6200],
      [12.9860, 77.6320],
      [12.9800, 77.6380],
      [12.9720, 77.6400]
    ]
  }
};

// --- Custom Leaflet Markers ---
let radarIcon = null;
let cascadeIcon = null;
if (typeof window !== 'undefined') {
  radarIcon = L.divIcon({
    className: "custom-radar-container",
    html: `<div class="radar-beacon"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

  cascadeIcon = L.divIcon({
    className: "custom-cascade-container",
    html: `<div class="cascade-marker"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });
}

// --- Helper Components ---

// Custom animated Dropdown Select Component
function CustomSelect({ value, onChange, options }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="custom-select-container" ref={containerRef}>
      <div 
        className={`custom-select-trigger ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{value}</span>
        <ChevronDown className={`custom-select-trigger-icon ${isOpen ? 'rotate' : ''}`} />
      </div>
      
      {isOpen && (
        <div className="custom-select-options-list">
          {options.map((option) => (
            <div
              key={option}
              className={`custom-select-option ${option === value ? 'selected' : ''}`}
              onClick={() => {
                onChange(option);
                setIsOpen(false);
              }}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Fluid Count-Up Counter
function Counter({ from = 0, to, duration = 1.2, unit = "", decimals = 0 }) {
  const [count, setCount] = useState(from);

  useEffect(() => {
    setCount(from);
    let animId = null;
    let startTime = null;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);

      // Ease out quad
      const ease = progress * (2 - progress);
      const currentVal = from + ease * (to - from);
      setCount(currentVal);

      if (progress < 1) {
        animId = requestAnimationFrame(animate);
      }
    };

    animId = requestAnimationFrame(animate);

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [from, to, duration]);

  return (
    <span>
      {decimals > 0 ? count.toFixed(decimals) : Math.round(count)}
      {unit && <span className="text-sm font-normal text-slate-500 dark:text-slate-400" style={{ marginLeft: '2px' }}>{unit}</span>}
    </span>
  );
}

// LLM Streaming Typewriter Effect
function StreamingText({ text, active, speed = 12 }) {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    if (!active) {
      setDisplayedText("");
      return;
    }

    const words = text.split(" ");
    let index = 0;
    setDisplayedText("");

    const interval = setInterval(() => {
      if (index < words.length) {
        setDisplayedText((prev) => (prev ? prev + " " + words[index] : words[index]));
        index++;
      } else {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, active, speed]);

  return <span>{displayedText}</span>;
}

// Dynamic Map Zoom and Pan Controller
function MapController({ center, zoom, isLoaded }) {
  const map = useMap();
  useEffect(() => {
    if (center && isLoaded) {
      map.flyTo(center, zoom, {
        duration: 2.0,
        easeLinearity: 0.25,
      });
    }
  }, [center, zoom, isLoaded, map]);
  return null;
}

// Shimmer Skeleton Loader for Metrics Cards
function MetricSkeleton() {
  return (
    <div className="telemetry-card animate-pulse space-y-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
      <div className="h-2.5 bg-slate-800 rounded w-1/2"></div>
      <div className="h-6 bg-slate-800 rounded w-3/4"></div>
    </div>
  );
}

// Shimmer Skeleton Loader for Playbook Details
function PlaybookSkeleton() {
  return (
    <div className="space-y-3.5 animate-pulse">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="p-4 rounded-2xl border border-slate-800/40 bg-black/20 space-y-2">
          <div className="h-3 bg-slate-850 rounded w-1/4"></div>
          <div className="h-2.5 bg-slate-850 rounded w-full"></div>
        </div>
      ))}
    </div>
  );
}

// --- Main Component ---
export default function CitySyncSimulation({ onExitConsole }) {
  const [corridor, setCorridor] = useState(CORRIDORS[0]);
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [timeOfDay, setTimeOfDay] = useState(18);
  const [duration, setDuration] = useState(1.5);
  const [isAiActive, setIsAiActive] = useState(true);

  // Intelligence Loading States
  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(true);
  const [generationKey, setGenerationKey] = useState(0);

  // References for Canvas animation status hooks
  const statusRef = useRef("Stable");
  const riskRef = useRef(4);

  // Shared state tracking for previous and current ML model values
  const [prevMetrics, setPrevMetrics] = useState({
    clearance: 0,
    cascadeRisk: 0,
    avgVelocity: 45,
    signalDelay: 0
  });

  const [currentMetrics, setCurrentMetrics] = useState({
    clearance: 110,
    status: "Stable",
    jurisdiction: "Metro Traffic Control",
    epicenter: [12.9177, 77.6233],
    zoom: 14,
    staticMarkers: [
      { pos: [12.9230, 77.6250], name: "HSR Layout Feeder" },
      { pos: [12.9140, 77.6180], name: "Madiwala Underpass Queue" },
      { pos: [12.9100, 77.6280], name: "Bommanahalli Entry Backlog" },
    ],
    affectedPath: [
      [12.9260, 77.6201],
      [12.9220, 77.6215],
      [12.9177, 77.6233],
      [12.9110, 77.6265],
      [12.9060, 77.6290]
    ],
    reroutingPath: [
      [12.9260, 77.6201],
      [12.9280, 77.6320],
      [12.9200, 77.6360],
      [12.9100, 77.6370],
      [12.9060, 77.6290]
    ],
    cascadeRisk: 54,
    avgVelocity: 26,
    signalDelay: 6.7,
    pLo: 90,
    pHi: 140,
    confidence: "Moderate",
    confidenceScore: 60,
    alt: null,
    isRealPrediction: false
  });

  // Calculate playbook details based on current classification
  const playbookData = useMemo(() => {
    const status = currentMetrics.status;
    const isAccident = eventType === "Major Accident";
    const isFlood = eventType === "Flooded Underpass";

    let barricading = "Position temporary traffic pylons to mark routes.";
    let manpower = "Deploy standard traffic wardens at feeder points.";
    let diversion = "Maintain standard signal synchronization patterns.";
    let timeline = "T+05: Set alert logs. T+15: Initiate standard monitoring cycle.";

    if (status === "Critical") {
      if (isAccident) {
        barricading = "Deploy hard reflective barricades at corridor entry and block lane 1 & 2. Dispatch heavy-duty recovery cranes.";
        manpower = "Assign 28 police officers across 7 junctions. Position 2 motorcycle response teams for rapid medical/tow access.";
        diversion = "Reroute civilian traffic to arterial lane 3B. Force adaptive signal prioritizing green waves (+45s) on feeder lanes.";
        timeline = "T+05: Isolate lanes & dispatch crane. T+12: Reroute flows. T+25: Evacuate accident vehicle. T+50: Clear gridlock.";
      } else if (isFlood) {
        barricading = "Erect water-resistant barriers at underpass entry. Place emergency pumps on site. Warn approaching vehicles via VMS.";
        manpower = "Deploy 35 personnel including civic pump operators. Place hazard warning vehicles with flashing beacons.";
        diversion = "Close inundated underpass completely. Divert traffic to elevated flyover routes and adjust arterial cycle offsets.";
        timeline = "T+05: Block underpass entry. T+15: Start pumping ops. T+30: Enforce detour. T+90: Recede water and clear debris.";
      } else {
        barricading = "Setup security barricades at all incoming slip roads. Guard major intersections to block unauthorized access.";
        manpower = "Deploy 24 officers and VIP security escort crew. Position tactical traffic sweepers at all high-risk nodes.";
        diversion = "Hold standard traffic for 10-minute intervals. Adjust traffic light loops to force continuous green wave.";
        timeline = "T+05: Setup route security. T+15: Clear corridor junctions. T+25: Convoy passage. T+35: Restore standard cycles.";
      }
    } else if (status === "Elevated") {
      barricading = "Erect soft orange barricades to isolate construction boundaries. Maintain lane narrowing warnings.";
      manpower = "Deploy 16 officers to manually coordinate signal phases. Establish tow truck standby zone 500m out.";
      diversion = "Reroute passenger vehicles to parallel arterial pathways. Adjust signal cycle times to mitigate intersection gridlock.";
      timeline = "T+05: Deploy warnings on digital displays. T+15: Mobilize wardens. T+30: Activate detour schedules. T+60: Clear backup.";
    } else {
      barricading = "Ensure clean lane separations. No immediate physical barricades required.";
      manpower = "Deploy standard patrol vehicle to monitor corridor velocity. Normal shift rotation.";
      diversion = "Keep standard signal schedules. Synchronize digital navigation systems with standard timings.";
      timeline = "T+05: System logs normal flow. T+30: Monitor peak transition. T+60: File standard automated status report.";
    }

    return { barricading, manpower, diversion, timeline };
  }, [currentMetrics.status, eventType]);

  // Click handler to run predictive ML models
  const handleGenerateIntelligence = async () => {
    if (!isAiActive) {
      toast.error("AI Ingestion Engine is currently inactive.");
      return;
    }

    setIsLoading(true);
    toast.loading("Intelligence generation initiated...", { id: "generating-report" });

    // Lock current values to previous values so count-up transitions from the current point
    setPrevMetrics({
      clearance: currentMetrics.clearance,
      cascadeRisk: currentMetrics.cascadeRisk,
      avgVelocity: currentMetrics.avgVelocity,
      signalDelay: currentMetrics.signalDelay
    });

    const data = CORRIDOR_DATA[corridor];

    // Map frontend eventType to model event_cause, event_type, priority, requires_road_closure, and veh_type
    let eventCause = "others";
    let eventTypeLog = "unplanned";
    let vehType = "Unknown";
    let requiresRoadClosure = 0;
    let priority = "Low";

    if (eventType === "Major Accident") {
      eventCause = "accident";
      eventTypeLog = "unplanned";
      vehType = "heavy_commercial";
      requiresRoadClosure = 1;
      priority = "High";
    } else if (eventType === "Flooded Underpass") {
      eventCause = "water_logging";
      eventTypeLog = "unplanned";
      vehType = "Unknown";
      requiresRoadClosure = 1;
      priority = "High";
    } else if (eventType === "Stadium Exit Surge") {
      eventCause = "congestion";
      eventTypeLog = "unplanned";
      vehType = "private_vehicle";
      requiresRoadClosure = 0;
      priority = "Low";
    } else if (eventType === "VIP Convoy Movement") {
      eventCause = "procession";
      eventTypeLog = "planned";
      vehType = "private_vehicle";
      requiresRoadClosure = 0;
      priority = "High";
    } else if (eventType === "Political Rally / Protest") {
      eventCause = "protest";
      eventTypeLog = "planned";
      vehType = "private_vehicle";
      requiresRoadClosure = 1;
      priority = "High";
    } else if (eventType === "Religious Procession") {
      eventCause = "procession";
      eventTypeLog = "planned";
      vehType = "Unknown";
      requiresRoadClosure = 1;
      priority = "Low";
    } else if (eventType === "Road Cave-in / Construction") {
      eventCause = "construction";
      eventTypeLog = "planned";
      vehType = "lcv";
      requiresRoadClosure = 1;
      priority = "High";
    } else if (eventType === "Severe Tree Fall") {
      eventCause = "tree_fall";
      eventTypeLog = "unplanned";
      vehType = "Unknown";
      requiresRoadClosure = 1;
      priority = "Low";
    } else if (eventType === "Pothole Maintenance Gridlock") {
      eventCause = "pot_holes";
      eventTypeLog = "planned";
      vehType = "lcv";
      requiresRoadClosure = 0;
      priority = "Low";
    } else if (eventType === "Heavy Vehicle Breakdown") {
      eventCause = "vehicle_breakdown";
      eventTypeLog = "unplanned";
      vehType = "heavy_commercial";
      requiresRoadClosure = 0;
      priority = "High";
    }

    // Map frontend corridor to model corridor
    let mappedCorridor = corridor;
    if (corridor === "Silk Board") {
      mappedCorridor = "Hosur Road";
    } else if (corridor === "Outer Ring Road") {
      mappedCorridor = "ORR East 1";
    } else if (corridor === "Hebbal Flyover") {
      mappedCorridor = "Bellary Road 1";
    }

    const latitude = data.center[0];
    const longitude = data.center[1];

    // Fetch static details mapping
    let junction = "Hebbal Junction";
    let policeStation = "Hebbala";
    let zone = "North Zone 1";

    if (corridor === "Silk Board") {
      junction = "Silk Board Junction";
      policeStation = "HSR Layout";
      zone = "South Zone 1";
    } else if (corridor === "Outer Ring Road") {
      junction = "Bellandur Junction";
      policeStation = "Bellandur";
      zone = "East Zone 1";
    } else if (corridor === "Hebbal Flyover") {
      junction = "Hebbal Junction";
      policeStation = "Hebbala";
      zone = "North Zone 1";
    } else if (corridor === "Bannerghata Road") {
      junction = "JD Mara Junction";
      policeStation = "Mico Layout";
      zone = "South Zone 2";
    } else if (corridor === "Hosur Road") {
      junction = "Bommanahalli Junction";
      policeStation = "Madiwala";
      zone = "South Zone 1";
    } else if (corridor === "Tumkur Road") {
      junction = "Jalahalli Cross Junction";
      policeStation = "Peenya";
      zone = "West Zone 1";
    } else if (corridor === "Mysore Road") {
      junction = "Nayandahalli Junction";
      policeStation = "Byatarayanapura";
      zone = "West Zone 2";
    } else if (corridor === "Old Airport Road") {
      junction = "Domlur Flyover";
      policeStation = "HAL Old Airport";
      zone = "East Zone 2";
    } else if (corridor === "Magadi Road") {
      junction = "Kamakshipalya Junction";
      policeStation = "Kamakshipalya";
      zone = "West Zone 1";
    } else if (corridor === "Old Madras Road") {
      junction = "Ramayya Circle";
      policeStation = "Halasur";
      zone = "East Zone 1";
    }

    // Convert JS day of week (Sunday=0) to Python Monday=0...Sunday=6
    const dayOfWeek = (new Date().getDay() + 6) % 7;

    const payload = {
      latitude,
      longitude,
      corridor: mappedCorridor,
      event_type: eventTypeLog,
      event_cause: eventCause,
      veh_type: vehType,
      requires_road_closure: requiresRoadClosure,
      priority,
      junction,
      police_station: policeStation,
      zone,
      hour: timeOfDay,
      day_of_week: dayOfWeek
    };

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
      const response = await fetch(`${apiUrl}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      const baseClearance = Math.round(result.p_med_mins);
      let status = "Stable";
      if (result.classification.urgency_tier === "CRITICAL" || result.classification.urgency_tier === "HIGH") {
        status = "Critical";
      } else if (result.classification.urgency_tier === "MODERATE") {
        status = "Elevated";
      }

      const cascadeRisk = Math.round(result.classification.urgency_score);
      const avgVelocity = Math.max(12, Math.round(50 - (baseClearance * 0.22)));
      const signalDelay = parseFloat(Math.min(15, 1.2 + (baseClearance * 0.05)).toFixed(1));

      // Sync refs for the canvas chart to access
      statusRef.current = status;
      riskRef.current = baseClearance;

      setCurrentMetrics({
        clearance: baseClearance,
        status,
        jurisdiction: data.jurisdiction,
        epicenter: data.center,
        zoom: data.zoom,
        staticMarkers: data.staticMarkers,
        affectedPath: data.affectedPath,
        reroutingPath: data.reroutingPath,
        cascadeRisk,
        avgVelocity,
        signalDelay,
        pLo: Math.round(result.p_lo_mins),
        pHi: Math.round(result.p_hi_mins),
        confidence: result.classification.confidence,
        confidenceScore: result.classification.confidence_score,
        alt: result.classification.alt,
        isRealPrediction: true
      });

      setIsLoading(false);
      setIsLoaded(true);
      setGenerationKey((k) => k + 1);
      toast.success(`AI report generated for ${corridor}!`, { id: "generating-report" });

    } catch (err) {
      console.warn("Prediction server offline or error. Falling back to local mock prediction.", err);
      toast.error("Prediction Server offline. Using offline estimation.", { id: "generating-report", duration: 3000 });

      // Local mock fallback logic (same as original)
      setTimeout(() => {
        setIsLoading(false);
        setIsLoaded(true);

        let baseClearance = data.baseClearance;
        if (eventType === "Major Accident") baseClearance += 55;
        else if (eventType === "Flooded Underpass") baseClearance += 80;
        else if (eventType === "Stadium Exit Surge") baseClearance += 40;
        else if (eventType === "VIP Convoy Movement") baseClearance += 20;
        else if (eventType === "Political Rally / Protest") baseClearance += 60;
        else if (eventType === "Religious Procession") baseClearance += 30;
        else if (eventType === "Road Cave-in / Construction") baseClearance += 45;
        else if (eventType === "Severe Tree Fall") baseClearance += 25;
        else if (eventType === "Pothole Maintenance Gridlock") baseClearance += 15;
        else if (eventType === "Heavy Vehicle Breakdown") baseClearance += 35;

        const isPeak = (timeOfDay >= 8 && timeOfDay <= 11) || (timeOfDay >= 17 && timeOfDay <= 21);
        if (isPeak) baseClearance += 35;
        baseClearance += Math.round(duration * 12);

        let status = "Stable";
        if (eventType === "Major Accident" || eventType === "Flooded Underpass" || eventType === "Political Rally / Protest" || baseClearance > 150) {
          status = "Critical";
        } else if (baseClearance > 100 || isPeak) {
          status = "Elevated";
        }

        const cascadeRisk = Math.min(99, Math.round(5 + (baseClearance * 0.45)));
        const avgVelocity = Math.max(12, Math.round(50 - (baseClearance * 0.22)));
        const signalDelay = parseFloat(Math.min(15, 1.2 + (baseClearance * 0.05)).toFixed(1));

        statusRef.current = status;
        riskRef.current = baseClearance;

        setCurrentMetrics({
          clearance: baseClearance,
          status,
          jurisdiction: data.jurisdiction,
          epicenter: data.center,
          zoom: data.zoom,
          staticMarkers: data.staticMarkers,
          affectedPath: data.affectedPath,
          reroutingPath: data.reroutingPath,
          cascadeRisk,
          avgVelocity,
          signalDelay,
          pLo: Math.round(baseClearance * 0.8),
          pHi: Math.round(baseClearance * 1.3),
          confidence: "Moderate",
          confidenceScore: 50,
          alt: null,
          isRealPrediction: false
        });

        setGenerationKey((k) => k + 1);
      }, 1000);
    }
  };

  // Status style maps
  const statusBadgeStyles = {
    Critical: { color: 'var(--accent-red)', bg: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)' },
    Elevated: { color: 'var(--accent-amber)', bg: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)' },
    Stable: { color: 'var(--accent-emerald)', bg: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)' }
  };

  // Forecast Volume Chart Canvas animation loop
  useEffect(() => {
    const forecastChart = document.getElementById('forecastChart');
    if (!forecastChart) return;
    const ctxForecast = forecastChart.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const animFrameIds = [];

    function resizeForecast() {
      const rect = forecastChart.parentNode.getBoundingClientRect();
      forecastChart.width = rect.width * dpr;
      forecastChart.height = rect.height * dpr;
      ctxForecast.scale(dpr, dpr);
    }
    
    window.addEventListener('resize', resizeForecast);
    resizeForecast();

    function renderForecastLoop() {
      const w = forecastChart.width / dpr;
      const h = forecastChart.height / dpr;
      ctxForecast.clearRect(0, 0, w, h);
      
      // Draw gridlines
      ctxForecast.strokeStyle = 'rgba(255,255,255,0.03)';
      ctxForecast.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const gy = (h / 4) * i;
        ctxForecast.beginPath();
        ctxForecast.moveTo(20, gy);
        ctxForecast.lineTo(w - 20, gy);
        ctxForecast.stroke();
      }
      
      const count = 30;
      const xStep = (w - 40) / (count - 1);
      
      // Draw Confidence bounds (shaded zone)
      ctxForecast.beginPath();
      for (let i = 0; i < count; i++) {
        const x = 20 + i * xStep;
        
        let base = 40 + Math.sin(i * 0.2) * 12;
        
        if (statusRef.current === "Critical") {
          const peakFactor = Math.max(0, 1 - Math.abs(i - 15) / 8);
          base += peakFactor * (riskRef.current * 0.35);
        } else if (statusRef.current === "Elevated") {
          const peakFactor = Math.max(0, 1 - Math.abs(i - 15) / 10);
          base += peakFactor * (riskRef.current * 0.22);
        }
        
        const variance = 10 + Math.sin(i * 0.1) * 3;
        const y = h - (base + variance) * (h / 150);
        
        if (i === 0) ctxForecast.moveTo(x, y);
        else ctxForecast.lineTo(x, y);
      }
      
      for (let i = count - 1; i >= 0; i--) {
        const x = 20 + i * xStep;
        let base = 40 + Math.sin(i * 0.2) * 12;
        if (statusRef.current === "Critical") {
          const peakFactor = Math.max(0, 1 - Math.abs(i - 15) / 8);
          base += peakFactor * (riskRef.current * 0.35);
        } else if (statusRef.current === "Elevated") {
          const peakFactor = Math.max(0, 1 - Math.abs(i - 15) / 10);
          base += peakFactor * (riskRef.current * 0.22);
        }
        const variance = 10 + Math.sin(i * 0.1) * 3;
        const y = h - (base - variance) * (h / 150);
        ctxForecast.lineTo(x, y);
      }
      
      ctxForecast.fillStyle = 'rgba(99, 102, 241, 0.05)';
      ctxForecast.fill();
      
      // Draw core prediction line
      ctxForecast.beginPath();
      for (let i = 0; i < count; i++) {
        const x = 20 + i * xStep;
        let base = 40 + Math.sin(i * 0.2) * 12;
        if (statusRef.current === "Critical") {
          const peakFactor = Math.max(0, 1 - Math.abs(i - 15) / 8);
          base += peakFactor * (riskRef.current * 0.35);
        } else if (statusRef.current === "Elevated") {
          const peakFactor = Math.max(0, 1 - Math.abs(i - 15) / 10);
          base += peakFactor * (riskRef.current * 0.22);
        }
        const y = h - base * (h / 150);
        
        if (i === 0) ctxForecast.moveTo(x, y);
        else ctxForecast.lineTo(x, y);
      }
      
      ctxForecast.strokeStyle = statusRef.current === "Critical" ? 'rgba(239, 68, 68, 0.8)' : (statusRef.current === "Elevated" ? 'rgba(245, 158, 11, 0.8)' : 'rgba(59, 130, 246, 0.8)');
      ctxForecast.lineWidth = 2.5;
      ctxForecast.stroke();
      
      // Draw timeline center mark (Now)
      const centerX = 20 + 12 * xStep;
      ctxForecast.beginPath();
      ctxForecast.moveTo(centerX, 0);
      ctxForecast.lineTo(centerX, h);
      ctxForecast.strokeStyle = 'rgba(255,255,255,0.15)';
      ctxForecast.setLineDash([4, 4]);
      ctxForecast.stroke();
      ctxForecast.setLineDash([]); // reset
      
      // Label "NOW"
      ctxForecast.font = 'bold 8px Inter, sans-serif';
      ctxForecast.fillStyle = 'rgba(255,255,255,0.4)';
      ctxForecast.fillText('NOW', centerX - 10, 15);
      
      const id = requestAnimationFrame(renderForecastLoop);
      animFrameIds.push(id);
    }

    renderForecastLoop();

    return () => {
      animFrameIds.forEach(id => cancelAnimationFrame(id));
      window.removeEventListener('resize', resizeForecast);
    };
  }, []);

  const handleExitClick = (e) => {
    e.preventDefault();
    if (onExitConsole) {
      onExitConsole();
    }
  };

  return (
    <div className="citysync-simulation-wrapper">
      <Toaster position="bottom-right" toastOptions={{
        style: {
          background: "#090f1f",
          color: "#f8fafc",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }
      }} />

      {/* Simulation Page Specific Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        body {
            height: 100vh;
            overflow: hidden;
            display: flex;
            flex-direction: column;
        }

        .dashboard-container {
            display: grid;
            grid-template-columns: 340px 1fr 420px;
            height: calc(100vh - 80px);
            margin-top: 80px;
            gap: 1.25rem;
            padding: 1.25rem;
            position: relative;
            z-index: 10;
        }

        /* Nav specific overrides */
        .simulation-nav {
            padding: 0.6rem 1.5rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
        }
        
        .simulation-status {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.9rem;
            font-weight: 700;
            color: var(--accent-emerald);
            background: rgba(16, 185, 129, 0.1);
            border: 1px solid rgba(16, 185, 129, 0.2);
            padding: 0.35rem 0.8rem;
            border-radius: 100px;
            letter-spacing: 0.05em;
            text-transform: uppercase;
        }
        
        .simulation-status-dot {
            width: 6px;
            height: 6px;
            background: var(--accent-emerald);
            border-radius: 50%;
            box-shadow: 0 0 8px var(--accent-emerald);
            animation: statusPulse 1.5s infinite alternate;
        }
        
        @keyframes statusPulse {
            0% { opacity: 0.5; }
            100% { opacity: 1; }
        }

        /* Dashboard Panels */
        .panel {
            display: flex;
            flex-direction: column;
            height: 100%;
            overflow: hidden;
            border-radius: 20px;
            padding: 1.5rem;
            background: rgba(7, 11, 20, 0.4);
        }

        .panel-header {
            margin-bottom: 1.25rem;
            padding-bottom: 0.75rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.06);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .panel-title {
            font-size: 1.15rem;
            font-weight: 700;
            letter-spacing: -0.01em;
            text-transform: uppercase;
            color: var(--text-primary);
        }

        .panel-subtitle {
            font-size: 0.85rem;
            color: var(--text-muted);
            font-weight: 500;
        }

        /* Left Panel - Telemetry & Config */
        .telemetry-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
            margin-bottom: 1.5rem;
        }

        .telemetry-card {
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid rgba(255, 255, 255, 0.04);
            border-radius: 12px;
            padding: 1rem;
            text-align: left;
            transition: var(--transition-fast);
        }

        .telemetry-card:hover {
            border-color: rgba(255, 255, 255, 0.08);
            background: rgba(255, 255, 255, 0.04);
        }

        .telemetry-value {
            font-family: var(--font-mono);
            font-size: 1.55rem;
            font-weight: 700;
            color: var(--text-primary);
            margin-top: 0.25rem;
        }

        .telemetry-label {
            font-size: 0.8rem;
            color: var(--text-secondary);
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.02em;
        }

        /* Input Controls */
        .config-form-section {
            flex-grow: 1;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 1.15rem;
            padding-right: 0.25rem;
        }

        .config-label-container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 0.5rem;
        }

        .config-input-label {
            font-size: 0.85rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: var(--text-muted);
        }

        .config-select-wrapper {
            position: relative;
        }

        .config-select {
            width: 100%;
            appearance: none;
            background: rgba(255,255,255,0.02);
            border: 1px solid rgba(255,255,255,0.06);
            border-radius: 12px;
            padding: 0.75rem 1rem;
            font-size: 0.95rem;
            color: var(--text-primary);
            outline: none;
            cursor: pointer;
            transition: var(--transition-fast);
        }

        .config-select:focus {
            border-color: var(--accent-indigo);
            background: rgba(255,255,255,0.05);
        }

        .config-select-icon {
            pointer-events: none;
            position: absolute;
            right: 0.85rem;
            top: 50%;
            transform: translateY(-50%);
            color: var(--text-muted);
        }

        .config-range-slider {
            width: 100%;
            height: 5px;
            background: rgba(255,255,255,0.08);
            border-radius: 100px;
            appearance: none;
            outline: none;
            cursor: pointer;
        }

        .config-range-slider::-webkit-slider-thumb {
            appearance: none;
            width: 14px;
            height: 14px;
            border-radius: 50%;
            background: var(--accent-indigo);
            box-shadow: 0 0 10px var(--accent-indigo);
            transition: transform 0.1s ease;
        }

        .config-range-slider::-webkit-slider-thumb:hover {
            transform: scale(1.2);
        }

        .generate-btn {
            width: 100%;
            padding: 0.95rem;
            border-radius: 100px;
            font-size: 0.95rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            background: linear-gradient(135deg, var(--accent-indigo) 0%, var(--accent-purple) 100%);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.1);
            cursor: pointer;
            box-shadow: 0 4px 15px rgba(99, 102, 241, 0.2);
            transition: var(--transition-smooth);
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
            margin-top: 0.5rem;
        }

        .generate-btn:hover:not(:disabled) {
            transform: translateY(-1px);
            box-shadow: 0 6px 20px rgba(99, 102, 241, 0.35);
        }

        .generate-btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }

        /* Center Panel - Leaflet Map */
        .map-panel {
            position: relative;
            padding: 0;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            overflow: hidden;
            background: #05070f;
        }

        .map-legend {
            position: absolute;
            bottom: 1.5rem;
            left: 1.5rem;
            z-index: 1000;
            background: rgba(7, 11, 20, 0.85);
            border: 1px solid rgba(255, 255, 255, 0.08);
            backdrop-filter: blur(12px);
            padding: 0.8rem 1rem;
            border-radius: 12px;
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            pointer-events: none;
        }

        .legend-item {
            display: flex;
            align-items: center;
            gap: 0.6rem;
            font-size: 0.85rem;
            color: var(--text-secondary);
            font-weight: 500;
        }

        .legend-color {
            width: 8px;
            height: 8px;
            border-radius: 50%;
        }

        /* Leaflet tile dark mode filter */
        .leaflet-tile-container img {
            filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%) !important;
        }
        
        .leaflet-container {
            background: #05070f !important;
            font-family: var(--font-sans) !important;
        }

        .custom-radar-container, .custom-cascade-container {
            background: transparent;
            border: none;
        }

        /* Custom Markers styling */
        .radar-beacon {
          position: relative;
          display: block;
          width: 16px;
          height: 16px;
          background-color: #ef4444;
          border-radius: 50%;
          border: 2px solid white;
          box-shadow: 0 0 10px rgba(239, 68, 68, 0.8);
        }
        .radar-beacon::before,
        .radar-beacon::after {
          content: "";
          position: absolute;
          top: -2px;
          left: -2px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 2px solid #ef4444;
          animation: radar-pulse 2s infinite ease-out;
        }
        .radar-beacon::after {
          animation-delay: 1s;
        }
        @keyframes radar-pulse {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          100% {
            transform: scale(4.5);
            opacity: 0;
          }
        }
        .cascade-marker {
          display: block;
          width: 12px;
          height: 12px;
          background-color: #f59e0b;
          border-radius: 50%;
          border: 1.5px solid white;
          box-shadow: 0 0 6px rgba(245, 158, 11, 0.8);
          animation: slow-pulse 3s infinite ease-in-out;
        }
        @keyframes slow-pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.8;
          }
          50% {
            transform: scale(1.35);
            opacity: 1;
          }
        }

        /* Right Panel - Forecast & Playbook */
        #panel-playbook {
            overflow-y: auto;
        }
        #panel-playbook::-webkit-scrollbar {
            width: 4px;
        }
        #panel-playbook::-webkit-scrollbar-thumb {
            background: rgba(255,255,255,0.06);
            border-radius: 2px;
        }

        .forecast-container {
            height: 125px;
            position: relative;
            margin-bottom: 1.25rem;
            flex-shrink: 0;
        }

        .playbook-card {
            background: rgba(255, 255, 255, 0.015);
            border: 1px solid rgba(255, 255, 255, 0.04);
            border-radius: 16px;
            padding: 1.25rem;
            margin-top: 1rem;
            flex-shrink: 0;
        }

        .playbook-steps {
            list-style: none;
            display: flex;
            flex-direction: column;
            gap: 0.75rem;
            padding: 0;
            margin: 0;
        }

        .step-item {
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
            padding: 0.8rem 1rem;
            background: rgba(255, 255, 255, 0.015);
            border: 1px solid rgba(255, 255, 255, 0.03);
            border-radius: 12px;
        }

        .step-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .step-badge {
            font-size: 0.75rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            padding: 0.15rem 0.5rem;
            border-radius: 100px;
        }

        .step-title-text {
            font-size: 0.9rem;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.02em;
        }

        .step-desc {
            font-size: 0.9rem;
            color: var(--text-secondary);
            line-height: 1.5;
            font-weight: 500;
        }

        /* Custom Scrollbar for columns */
        .config-form-section::-webkit-scrollbar,
        .playbook-steps::-webkit-scrollbar {
            width: 4px;
        }
        .config-form-section::-webkit-scrollbar-thumb,
        .playbook-steps::-webkit-scrollbar-thumb {
            background: rgba(255,255,255,0.06);
            border-radius: 2px;
        }

        /* Screen adaptive */
        @media (max-width: 1300px) {
            .dashboard-container {
                grid-template-columns: 300px 1fr 360px;
                padding: 0.75rem;
                gap: 0.75rem;
            }
        }
        
        @media (max-width: 992px) {
            body {
                height: auto;
                overflow: auto;
            }
            .dashboard-container {
                grid-template-columns: 1fr;
                height: auto;
                margin-top: 80px;
            }
            .panel {
                height: 450px;
            }
            .map-panel {
                height: 550px;
                order: -1;
            }
        }

        /* Custom Select Styles */
        .custom-select-container {
            position: relative;
            width: 100%;
        }
        
        .custom-select-trigger {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            background: rgba(255,255,255,0.02);
            border: 1px solid rgba(255,255,255,0.06);
            border-radius: 12px;
            padding: 0.75rem 1rem;
            font-size: 0.95rem;
            color: var(--text-primary);
            cursor: pointer;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        .custom-select-trigger:hover, .custom-select-trigger.active {
            border-color: var(--accent-indigo);
            background: rgba(255,255,255,0.04);
            box-shadow: 0 0 10px rgba(99, 102, 241, 0.1);
        }
        
        .custom-select-trigger-icon {
            width: 1rem;
            height: 1rem;
            color: var(--text-muted);
            transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        .custom-select-trigger-icon.rotate {
            transform: rotate(180deg);
            color: var(--accent-indigo);
        }
        
        .custom-select-options-list {
            position: absolute;
            top: calc(100% + 6px);
            left: 0;
            width: 100%;
            background: rgba(7, 11, 20, 0.95);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 12px;
            padding: 0.4rem;
            z-index: 1050;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(12px);
            max-height: 200px;
            overflow-y: auto;
            animation: dropdownSlideIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            opacity: 0;
            transform: translateY(-8px);
        }

        .custom-select-options-list::-webkit-scrollbar {
            width: 4px;
        }
        .custom-select-options-list::-webkit-scrollbar-thumb {
            background: rgba(255,255,255,0.1);
            border-radius: 2px;
        }
        
        @keyframes dropdownSlideIn {
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .custom-select-option {
            padding: 0.65rem 0.85rem;
            font-size: 0.85rem;
            border-radius: 8px;
            color: var(--text-secondary);
            cursor: pointer;
            transition: all 0.2s ease;
            text-align: left;
        }
        
        .custom-select-option:hover {
            background: rgba(255,255,255,0.05);
            color: var(--text-primary);
        }
        
        .custom-select-option.selected {
            background: rgba(99, 102, 241, 0.15);
            color: var(--accent-indigo);
            font-weight: 600;
        }
      ` }} />

      {/* Ambient Gradients in Background */}
      <div className="bg-ambient-glows">
        <div className="glow-1"></div>
        <div className="glow-2" style={{ background: "radial-gradient(circle, rgba(59, 130, 246, 0.05) 0%, transparent 60%)" }}></div>
      </div>

      {/* Floating Navigation Pill */}
      <div className="nav-wrapper">
        <nav className="floating-nav simulation-nav">
          <a href="index.html" className="nav-logo" id="nav-logo-link" onClick={handleExitClick}>
            <div className="logo-dot"></div>
            <span>CITYSYNC <span style={{ fontWeight: 300, opacity: 0.8 }}>COMMAND</span></span>
          </a>
          
          <div className="simulation-status">
            <div className="simulation-status-dot"></div>
            <span>SYSTEM ONLINE: METRO FEED</span>
          </div>
          
          <a href="index.html" className="nav-link" style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }} id="nav-back-btn" onClick={handleExitClick}>
            ← Exit Console
          </a>
        </nav>
      </div>

      {/* Operations Dashboard Container */}
      <div className="dashboard-container">
        
        {/* Left Panel: Configuration Controls ONLY */}
        <div className="panel glass-panel" id="panel-telemetry">
          <div className="panel-header" style={{ marginBottom: "1rem" }}>
            <div>
              <h2 className="panel-title">System Ingestion</h2>
              <span className="panel-subtitle">ML Prediction Config</span>
            </div>
          </div>

          {/* AI Model Ingestion Toggle */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
            padding: '0.85rem 1rem',
            borderRadius: '12px',
            marginBottom: '1.25rem',
            flexShrink: 0
          }}>
            <span className="config-input-label" style={{ margin: 0, fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: isAiActive ? '#6366f1' : 'var(--text-muted)' }}>
              <Cpu className="h-4 w-4" /> AI Ingestion Engine
            </span>
            <label className="switch" style={{
              position: 'relative',
              display: 'inline-block',
              width: '36px',
              height: '20px',
              flexShrink: 0
            }}>
              <input 
                type="checkbox" 
                checked={isAiActive}
                onChange={(e) => setIsAiActive(e.target.checked)}
                style={{ opacity: 0, width: 0, height: 0 }}
              />
              <span style={{
                position: 'absolute',
                cursor: 'pointer',
                top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: isAiActive ? '#6366f1' : 'rgba(255,255,255,0.1)',
                transition: '0.3s',
                borderRadius: '34px',
                boxShadow: isAiActive ? '0 0 8px #6366f1' : 'none'
              }}>
                <span style={{
                  position: 'absolute',
                  content: '""',
                  height: '14px',
                  width: '14px',
                  left: isAiActive ? '18px' : '3px',
                  bottom: '3px',
                  backgroundColor: 'white',
                  transition: '0.3s',
                  borderRadius: '50%'
                }}></span>
              </span>
            </label>
          </div>
          
          <div className="panel-header" style={{ marginBottom: "0.75rem", border: "none", padding: "0" }}>
            <div className="flex items-center gap-1.5">
              <Settings className="h-4 w-4 text-[#3D5AFE]" />
              <h2 className="panel-title" style={{ fontSize: "0.85rem" }}>ML Config Controls</h2>
            </div>
          </div>
          
          <div className="config-form-section">
            {/* Choose location/corridor */}
            <div style={{ zIndex: 110 }}>
              <div className="config-label-container">
                <span className="config-input-label">Select Location (Corridor)</span>
              </div>
              <CustomSelect
                value={corridor}
                onChange={setCorridor}
                options={CORRIDORS}
              />
            </div>

            {/* Choose anomaly/event type */}
            <div style={{ zIndex: 100 }}>
              <div className="config-label-container">
                <span className="config-input-label">Select Anomaly Event</span>
              </div>
              <CustomSelect
                value={eventType}
                onChange={setEventType}
                options={EVENT_TYPES}
              />
            </div>

            {/* Choose timing/time of day */}
            <div>
              <div className="config-label-container">
                <span className="config-input-label">Timing of Day</span>
                <span className="text-xs font-bold text-[#6366f1]" style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '0.1rem 0.5rem', borderRadius: '4px' }}>
                  {String(timeOfDay).padStart(2, "0")}:00
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={23}
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(Number(e.target.value))}
                className="config-range-slider"
              />
            </div>

            {/* Choose duration */}
            <div>
              <div className="config-label-container">
                <span className="config-input-label">Estimated Duration</span>
                <span className="text-xs font-bold text-[#6366f1]" style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '0.1rem 0.5rem', borderRadius: '4px' }}>
                  {duration.toFixed(1)} hrs
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={8.0}
                step={0.5}
                value={duration}
                onChange={(e) => setDuration(parseFloat(e.target.value))}
                className="config-range-slider"
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.45rem', lineHeight: '1.4' }}>
                💡 <strong>Event Duration:</strong> The active span of the physical disruption itself (e.g. how long roadwork takes, or how long a vehicle remains stalled), not the time to clear traffic.
              </p>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerateIntelligence}
              disabled={isLoading || !isAiActive}
              className="generate-btn"
              style={{
                background: isAiActive 
                  ? 'linear-gradient(135deg, var(--accent-indigo) 0%, var(--accent-purple) 100%)' 
                  : 'rgba(255,255,255,0.05)',
                color: isAiActive ? 'white' : 'var(--text-muted)',
                cursor: isAiActive ? 'pointer' : 'not-allowed'
              }}
            >
              <Sparkles className="h-4 w-4" />
              {!isAiActive ? "AI Engine Inactive" : (isLoading ? "Running ML Models..." : "Generate Predictive Plan")}
            </button>
          </div>
        </div>

        {/* Center Panel: Leaflet Map */}
        <div className="panel glass-panel map-panel" id="panel-map">
          {/* Leaflet map implementation */}
          <div className="relative flex-1 rounded-2xl overflow-hidden border border-white/10 h-full">
            <MapContainer
              center={[12.9716, 77.5946]}
              zoom={11}
              scrollWheelZoom={true}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapController
                center={currentMetrics.epicenter}
                zoom={currentMetrics.zoom}
                isLoaded={isLoaded && !isLoading}
              />

              {isLoaded && !isLoading && (
                <>
                  {currentMetrics.affectedPath && (
                    <>
                      <Polyline
                        positions={currentMetrics.affectedPath}
                        color="#f59e0b"
                        weight={8}
                        opacity={0.6}
                      />
                      <Polyline
                        positions={currentMetrics.affectedPath}
                        color="#ef4444"
                        weight={4}
                        opacity={0.9}
                      />
                    </>
                  )}

                  {currentMetrics.reroutingPath && (
                    <>
                      <Polyline
                        positions={currentMetrics.reroutingPath}
                        color="#10b981"
                        weight={8}
                        opacity={0.4}
                      />
                      <Polyline
                        positions={currentMetrics.reroutingPath}
                        color="#10b981"
                        weight={4}
                        opacity={1.0}
                        dashArray="8, 8"
                      />
                    </>
                  )}

                  <Marker position={currentMetrics.epicenter} icon={radarIcon}>
                    <Popup>
                      <div className="text-xs p-1 font-sans text-slate-800" style={{ minWidth: '150px' }}>
                        <p className="text-red-500 font-extrabold uppercase tracking-wider text-[10px] mb-1">Epicenter Hotspot</p>
                        <p className="font-bold">{eventType}</p>
                        <p className="text-[10px] mt-0.5 text-slate-500">{corridor}</p>
                        <p className="text-[10px] mt-0.5 text-slate-500 font-medium">Jurisdiction: {currentMetrics.jurisdiction}</p>
                      </div>
                    </Popup>
                  </Marker>

                  {currentMetrics.staticMarkers.map((marker, index) => (
                    <Marker key={index} position={marker.pos} icon={cascadeIcon}>
                      <Popup>
                        <div className="text-xs p-1 font-sans text-slate-800">
                          <p className="text-amber-500 font-extrabold uppercase tracking-wider text-[10px] mb-1">Cascading Gridlock</p>
                          <p className="font-bold">{marker.name}</p>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </>
              )}
            </MapContainer>

            {/* Spinner Overlay */}
            {isLoading && (
              <div className="absolute inset-0 bg-[#05070f]/75 backdrop-blur-sm z-[1000] flex items-center justify-center text-white">
                <div className="text-center space-y-3">
                  <Cpu className="h-10 w-10 text-[#6366f1] animate-spin mx-auto" />
                  <p className="text-sm font-semibold tracking-wide">Recalculating routing propagation...</p>
                  <p className="text-xs text-slate-500">Estimating corridor spillbacks and node convolutions</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Map Legend */}
          <div className="map-legend">
            <div className="legend-item">
              <div style={{ width: "16px", height: "6px", background: "linear-gradient(90deg, #f59e0b, #ef4444)", borderRadius: "2px", boxShadow: "0 0 4px #ef4444" }}></div>
              <span>Affected Corridor (Gridlock)</span>
            </div>
            <div className="legend-item">
              <div style={{ width: "16px", height: "4px", borderTop: "3px dashed #10b981" }}></div>
              <span>Recommended Reroute</span>
            </div>
            <div className="legend-item">
              <div className="legend-color" style={{ background: "rgba(16, 185, 129, 0.85)" }}></div>
              <span>Nominal Velocity (&gt; 40 km/h)</span>
            </div>
            <div className="legend-item">
              <div className="legend-color" style={{ background: "rgba(245, 158, 11, 0.85)" }}></div>
              <span>Retarded Flow (20–40 km/h)</span>
            </div>
            <div className="legend-item">
              <div className="legend-color" style={{ background: "rgba(239, 68, 68, 0.85)" }}></div>
              <span>Gridlock Cascade (&lt; 20 km/h)</span>
            </div>
          </div>
        </div>

        {/* Right Panel: Telemetry Grid + AI Model Confidence + Predictive Forecast & Playbook Execution */}
        <div className="panel glass-panel" id="panel-playbook">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Operations Engine</h2>
              <span className="panel-subtitle">AI Response Mitigation & Predictions</span>
            </div>
            
            {/* Status indicator badge */}
            {!isLoading && (
              <span className="step-badge" style={{ ...statusBadgeStyles[currentMetrics.status] }}>
                {currentMetrics.status}
              </span>
            )}
          </div>

          {/* Telemetry Grid (resultant values) */}
          <div className="telemetry-grid" style={{ marginBottom: '1.25rem', flexShrink: 0 }}>
            <div className="telemetry-card">
              <span className="telemetry-label">Cascade Risk</span>
              <div className="telemetry-value" id="val-cascade-risk" style={{ color: currentMetrics.status === 'Critical' ? 'var(--accent-red)' : (currentMetrics.status === 'Elevated' ? 'var(--accent-amber)' : 'var(--accent-emerald)') }}>
                {isLoading ? (
                  <span className="animate-pulse">--</span>
                ) : (
                  <Counter from={prevMetrics.cascadeRisk} to={currentMetrics.cascadeRisk} unit="%" />
                )}
              </div>
            </div>
            <div className="telemetry-card">
              <span className="telemetry-label">Avg Velocity</span>
              <div className="telemetry-value" id="val-avg-velocity">
                {isLoading ? (
                  <span className="animate-pulse">--</span>
                ) : (
                  <Counter from={prevMetrics.avgVelocity} to={currentMetrics.avgVelocity} unit="km/h" />
                )}
              </div>
            </div>
            <div className="telemetry-card">
              <span className="telemetry-label">Clearance Time</span>
              <div className="telemetry-value" id="val-active-jams">
                {isLoading ? (
                  <span className="animate-pulse">--</span>
                ) : (
                  <Counter from={prevMetrics.clearance} to={currentMetrics.clearance} unit="min" />
                )}
              </div>
              {currentMetrics.isRealPrediction && !isLoading && (
                <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontWeight: 650, marginTop: '0.2rem' }}>
                  Range: {currentMetrics.pLo}-{currentMetrics.pHi} min
                </div>
              )}
            </div>
            <div className="telemetry-card">
              <span className="telemetry-label">Signal Delay</span>
              <div className="telemetry-value" id="val-signal-delay" style={{ color: "var(--accent-amber)" }}>
                {isLoading ? (
                  <span className="animate-pulse">--</span>
                ) : (
                  <Counter from={prevMetrics.signalDelay} to={currentMetrics.signalDelay} unit="s" decimals={1} />
                )}
              </div>
            </div>
          </div>

          {/* AI Model Prediction Confidence Meter */}
          {currentMetrics.isRealPrediction && !isLoading && (
            <div style={{
              marginBottom: '1.25rem',
              padding: '0.85rem 1rem',
              borderRadius: '12px',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              background: 'rgba(99, 102, 241, 0.04)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem',
              textAlign: 'left',
              flexShrink: 0
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6366f1', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Sparkles className="h-3.5 w-3.5" /> AI MODEL CONFIDENCE
                </span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {currentMetrics.confidence} ({currentMetrics.confidenceScore}%)
                </span>
              </div>
              <div style={{ width: '100%', background: 'rgba(255,255,255,0.06)', borderRadius: '100px', height: '6px', overflow: 'hidden' }}>
                <div style={{ 
                  height: '100%', 
                  background: 'linear-gradient(90deg, #6366f1 0%, #a855f7 100%)', 
                  width: `${currentMetrics.confidenceScore}%`,
                  borderRadius: '100px'
                }}></div>
              </div>
              {currentMetrics.alt && (
                <div style={{ fontSize: '0.7rem', color: '#f59e0b', fontWeight: 600, marginTop: '0.15rem' }}>
                  ⚠️ Potential escalation to {currentMetrics.alt} duration
                </div>
              )}
            </div>
          )}
          
          <div className="panel-subtitle" style={{ textTransform: "uppercase", fontWeight: 700, marginBottom: "0.5rem", letterSpacing: "0.05em", flexShrink: 0 }}>90-Min Volume Forecast</div>
          <div className="forecast-container">
            <canvas id="forecastChart" style={{ width: "100%", height: "100%", display: "block" }}></canvas>
          </div>
          
          <div className="playbook-card" id="playbook-card-section">
            <div className="panel-subtitle" style={{ textTransform: "uppercase", fontWeight: 700, color: "var(--accent-indigo)", letterSpacing: "0.05em", display: "block", marginBottom: "0.75rem" }}>
              AI Response Playbook
            </div>
            
            {isLoading ? (
              <PlaybookSkeleton />
            ) : (
              <ul className="playbook-steps" id="playbook-steps-list">
                {/* Barricading */}
                <li className="step-item">
                  <div className="step-header">
                    <div className="step-title-text text-red-500" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <TrafficCone className="h-3.5 w-3.5" />
                      <span>Barricading</span>
                    </div>
                    <span className="step-badge" style={{ color: 'var(--accent-red)', bg: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.15)', padding: '0.05rem 0.4rem', fontSize: '0.6rem' }}>
                      Physical
                    </span>
                  </div>
                  <p className="step-desc">
                    <StreamingText key={`${generationKey}-barr`} text={playbookData.barricading} active={!isLoading} />
                  </p>
                </li>

                {/* Manpower */}
                <li className="step-item">
                  <div className="step-header">
                    <div className="step-title-text text-amber-500" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Users className="h-3.5 w-3.5" />
                      <span>Manpower</span>
                    </div>
                    <span className="step-badge" style={{ color: 'var(--accent-amber)', bg: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.15)', padding: '0.05rem 0.4rem', fontSize: '0.6rem' }}>
                      Field Ops
                    </span>
                  </div>
                  <p className="step-desc">
                    <StreamingText key={`${generationKey}-man`} text={playbookData.manpower} active={!isLoading} />
                  </p>
                </li>

                {/* Diversions */}
                <li className="step-item">
                  <div className="step-header">
                    <div className="step-title-text text-emerald-500" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Route className="h-3.5 w-3.5" />
                      <span>Diversion Routing</span>
                    </div>
                    <span className="step-badge" style={{ color: 'var(--accent-emerald)', bg: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.15)', padding: '0.05rem 0.4rem', fontSize: '0.6rem' }}>
                      Active
                    </span>
                  </div>
                  <p className="step-desc">
                    <StreamingText key={`${generationKey}-div`} text={playbookData.diversion} active={!isLoading} />
                  </p>
                </li>

                {/* Timeline */}
                <li className="step-item">
                  <div className="step-header">
                    <div className="step-title-text text-blue-500" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Clock3 className="h-3.5 w-3.5" />
                      <span>Phased Timeline</span>
                    </div>
                    <span className="step-badge" style={{ color: 'var(--accent-blue)', bg: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.15)', padding: '0.05rem 0.4rem', fontSize: '0.6rem' }}>
                      Milestones
                    </span>
                  </div>
                  <p className="step-desc">
                    <StreamingText key={`${generationKey}-time`} text={playbookData.timeline} active={!isLoading} />
                  </p>
                </li>
              </ul>
            )}
          </div>

          {/* System Glossary & Metrics Guide */}
          <div className="playbook-card" style={{ marginTop: '1rem', background: 'rgba(255, 255, 255, 0.015)', border: '1px solid rgba(255, 255, 255, 0.04)' }}>
            <div className="panel-subtitle" style={{ textTransform: "uppercase", fontWeight: 700, color: "var(--accent-indigo)", letterSpacing: "0.05em", display: "block", marginBottom: "0.75rem" }}>
              System Glossary & Metrics Guide
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.8rem', lineHeight: '1.4', color: 'var(--text-secondary)' }}>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>⏱️ Estimated Duration (Input):</strong>
                <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-muted)' }}>
                  Expected physical duration of the source disruption (e.g. how long roadwork takes, or how long a vehicle remains stalled). The ML models use this input to compute congestion compounding over time.
                </p>
              </div>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.6rem' }}>
                <strong style={{ color: 'var(--text-primary)' }}>⏳ Clearance Time (Output):</strong>
                <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-muted)' }}>
                  The predicted total time (in minutes) required for traffic density to recover back to baseline speed flow after the incident response is initiated.
                </p>
              </div>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.6rem' }}>
                <strong style={{ color: 'var(--text-primary)' }}>⚠️ Cascade Risk (Output):</strong>
                <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-muted)' }}>
                  Probability (percentage) that primary congestion spills over to feed roads, junctions, and surrounding streets, initiating a chain gridlock cascade.
                </p>
              </div>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.6rem' }}>
                <strong style={{ color: 'var(--text-primary)' }}>🚗 Avg Velocity (Output):</strong>
                <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-muted)' }}>
                  Predicted average vehicular transit speed (in km/h) across all lanes of the corridor during the active window of the incident.
                </p>
              </div>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.6rem' }}>
                <strong style={{ color: 'var(--text-primary)' }}>🚦 Signal Delay (Output):</strong>
                <p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-muted)' }}>
                  Extra average wait time (in seconds) added per vehicle at signalized intersections on the corridor due to adaptive gating adjustments.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
