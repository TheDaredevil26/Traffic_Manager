import "leaflet/dist/leaflet.css";
import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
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
  ArrowLeft,
  Settings,
  HelpCircle,
  TrendingUp,
  Cpu
} from "lucide-react";



// --- Constants & Data ---
const EVENT_TYPES = [
  "Major Accident",
  "Stadium Exit Surge",
  "VIP Convoy Movement",
  "Flooded Underpass",
];

const CORRIDORS = [
  "Silk Board",
  "Outer Ring Road",
  "Hebbal Flyover",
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
  },
};

// --- Custom Leaflet Markers ---
const radarIcon = L.divIcon({
  className: "custom-radar-container",
  html: `<div class="radar-beacon"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const cascadeIcon = L.divIcon({
  className: "custom-cascade-container",
  html: `<div class="cascade-marker"></div>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

// --- Helper Components ---

// Fluid Count-Up Counter
function Counter({ from = 0, to, duration = 1.2, unit = "min" }) {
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
      const currentVal = Math.round(from + ease * (to - from));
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
      {count} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">{unit}</span>
    </span>
  );
}

// LLM Streaming Typewriter Effect
function StreamingText({ text, active, speed = 15 }) {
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
    <div className="glass glass-dark p-6 rounded-3xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-xl shadow-lg shadow-blue-900/5 animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-3 bg-slate-300 dark:bg-slate-700 rounded w-1/3"></div>
        <div className="h-8 w-8 bg-slate-300 dark:bg-slate-700 rounded-xl"></div>
      </div>
      <div className="h-6 bg-slate-300 dark:bg-slate-700 rounded w-3/4"></div>
    </div>
  );
}

// Shimmer Skeleton Loader for Playbook Details
function PlaybookSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/30 dark:bg-black/20 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-6 w-6 bg-slate-300 dark:bg-slate-700 rounded-lg"></div>
            <div className="h-4 bg-slate-300 dark:bg-slate-700 rounded w-1/4"></div>
            <div className="h-4 bg-slate-300 dark:bg-slate-700 rounded w-1/6"></div>
          </div>
          <div className="space-y-2">
            <div className="h-3 bg-slate-300 dark:bg-slate-700 rounded w-full"></div>
            <div className="h-3 bg-slate-300 dark:bg-slate-700 rounded w-5/6"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

// --- Main Component ---
export default function Dashboard() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "dark";
  });

  useEffect(() => {
    localStorage.setItem("theme", theme);
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const [corridor, setCorridor] = useState(CORRIDORS[0]);
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [timeOfDay, setTimeOfDay] = useState(18);
  const [activeStep, setActiveStep] = useState(3);

  // Intelligence Loading States
  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(true);
  const [generationKey, setGenerationKey] = useState(0);

  const isDark = theme === "dark";

  // Calculate Metrics based on Corridor, Event Type, Time of Day
  const currentMetrics = useMemo(() => {
    const data = CORRIDOR_DATA[corridor];
    if (!data) return { clearance: 60, status: "Stable", jurisdiction: "City Command" };

    let clearance = data.baseClearance;

    // Event multiplier
    if (eventType === "Major Accident") clearance += 55;
    else if (eventType === "Flooded Underpass") clearance += 80;
    else if (eventType === "Stadium Exit Surge") clearance += 40;
    else if (eventType === "VIP Convoy Movement") clearance += 20;

    // Peak hours adjustment (8-11 and 17-21)
    const isPeak = (timeOfDay >= 8 && timeOfDay <= 11) || (timeOfDay >= 17 && timeOfDay <= 21);
    if (isPeak) clearance += 35;

    // Status assignment
    let status = "Stable";
    if (eventType === "Major Accident" || eventType === "Flooded Underpass" || clearance > 150) {
      status = "Critical";
    } else if (clearance > 100 || isPeak) {
      status = "Elevated";
    }

    return {
      clearance,
      status,
      jurisdiction: data.jurisdiction,
      epicenter: data.center,
      zoom: data.zoom,
      staticMarkers: data.staticMarkers,
    };
  }, [corridor, eventType, timeOfDay]);

  // Generate Playbook instructions based on status & variables
  const playbookData = useMemo(() => {
    const status = currentMetrics.status;
    const isAccident = eventType === "Major Accident";
    const isFlood = eventType === "Flooded Underpass";
    const isVip = eventType === "VIP Convoy Movement";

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
      if (isVip) {
        barricading = "Maintain temporary dividers on main lanes. Prepare security cones at intersecting checkpoints.";
        manpower = "Deploy 12 traffic personnel to secure intersections. Enable manual override for signal sweeps.";
        diversion = "Brief hold on feeder corridors. Divert local transit to service lanes for smooth highway transition.";
        timeline = "T+05: Enable pre-empt patterns. T+12: Secure VIP lane. T+20: Complete transit. T+30: Revert to standard.";
      } else {
        barricading = "Ensure clean lane separations. No immediate physical barricades required.";
        manpower = "Deploy standard patrol vehicle to monitor corridor velocity. Normal shift rotation.";
        diversion = "Keep standard signal schedules. Synchronize digital navigation systems with standard timings.";
        timeline = "T+05: System logs normal flow. T+30: Monitor peak transition. T+60: File standard automated status report.";
      }
    }

    return { barricading, manpower, diversion, timeline };
  }, [currentMetrics.status, eventType]);

  // Click handler for Intelligence Generator
  const handleGenerateIntelligence = () => {
    setIsLoading(true);
    toast.loading("Intelligence generation initiated...", { id: "generating-report" });

    setTimeout(() => {
      setIsLoading(false);
      setIsLoaded(true);
      setGenerationKey((k) => k + 1);
      toast.success(`Intelligence report generated for ${corridor}!`, { id: "generating-report" });
    }, 2500);
  };

  // Status Style Resolver
  const statusColors = {
    Critical: "text-red-500 bg-red-500/10 border-red-500/30 dark:bg-red-500/20 dark:border-red-500/40",
    Elevated: "text-amber-500 bg-amber-500/10 border-amber-500/30 dark:bg-amber-500/20 dark:border-amber-500/40",
    Stable: "text-emerald-500 bg-emerald-500/10 border-emerald-500/30 dark:bg-emerald-500/20 dark:border-emerald-500/40",
  };

  // Grid layout animation config
  const dashboardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  };

  return (
    <div className={`min-h-screen w-full transition-colors duration-300 overflow-x-hidden ${isDark
        ? "bg-gradient-to-br from-black via-gray-900 to-blue-950 text-slate-200 dark"
        : "bg-gradient-to-br from-[#EAF2FB] via-[#EEF0FA] to-[#F3E9F7] text-slate-800"
      }`}>
      {/* Toast Notification Container */}
      <Toaster position="bottom-right" toastOptions={{
        style: {
          background: isDark ? "#1e293b" : "#ffffff",
          color: isDark ? "#f8fafc" : "#0f172a",
          border: isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(0, 0, 0, 0.05)",
        }
      }} />

      {/* Header Bar */}
      <header className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 relative z-50">
        <div className="glass glass-dark flex items-center justify-between rounded-3xl p-4 border border-white/50 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-xl shadow-lg shadow-blue-900/5 dark:shadow-2xl dark:shadow-black/60">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#3D5AFE]/15 text-[#3D5AFE]">
              <TrafficCone className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">CitySync Command</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">AI-Driven Congestion Predictor</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/60 bg-white/70 px-4 py-2.5 text-sm font-medium shadow-sm transition hover:scale-[1.02] hover:bg-white/90 dark:border-white/10 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              className="inline-flex items-center justify-center h-10 w-10 sm:w-auto sm:px-4 gap-2 rounded-2xl border border-white/60 bg-white/70 text-sm font-medium shadow-sm transition hover:scale-[1.02] hover:bg-white/90 dark:border-white/10 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200"
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" />
                  <span className="hidden sm:inline">Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#3D5AFE]" />
                  <span className="hidden sm:inline">Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8 relative z-20">
        <div className="grid gap-8 lg:grid-cols-12 items-start">

          {/* Sidebar Configuration Form */}
          <aside className="lg:col-span-3">
            <div className="glass glass-dark rounded-3xl p-6 border border-white/50 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-xl shadow-lg shadow-blue-900/5 dark:shadow-2xl dark:shadow-black/60">
              <div className="flex items-center gap-2 mb-6">
                <Settings className="h-4 w-4 text-[#3D5AFE]" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Configuration</h2>
              </div>

              <div className="space-y-5">
                {/* Corridor Select */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400">Select Corridor</label>
                  <div className="relative">
                    <select
                      value={corridor}
                      onChange={(e) => setCorridor(e.target.value)}
                      className="w-full appearance-none rounded-2xl border border-white/70 bg-white/80 px-4 py-3 pr-10 text-sm shadow-sm outline-none transition focus:border-[#3D5AFE] focus:ring-2 focus:ring-[#3D5AFE]/20 dark:border-white/10 dark:bg-white/5 text-slate-800 dark:text-slate-200"
                    >
                      {CORRIDORS.map((c) => (
                        <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                          {c}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>

                {/* Event Type Select */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400">Select Event Type</label>
                  <div className="relative">
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="w-full appearance-none rounded-2xl border border-white/70 bg-white/80 px-4 py-3 pr-10 text-sm shadow-sm outline-none transition focus:border-[#3D5AFE] focus:ring-2 focus:ring-[#3D5AFE]/20 dark:border-white/10 dark:bg-white/5 text-slate-800 dark:text-slate-200"
                    >
                      {EVENT_TYPES.map((et) => (
                        <option key={et} value={et} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                          {et}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>

                {/* Time of Day Slider */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-400">Time of Day</label>
                    <span className="text-xs font-bold text-[#3D5AFE] bg-[#3D5AFE]/10 px-2 py-0.5 rounded-lg">
                      {String(timeOfDay).padStart(2, "0")}:00
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={23}
                    value={timeOfDay}
                    onChange={(e) => setTimeOfDay(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 dark:bg-slate-800 accent-[#3D5AFE] transition"
                  />
                  <div className="mt-1.5 flex justify-between text-[10px] font-medium text-slate-400 dark:text-slate-500">
                    <span>Morning Peak (08:00)</span>
                    <span>Evening Peak (18:00)</span>
                  </div>
                </div>

                {/* Generate Action Button */}
                <motion.button
                  type="button"
                  onClick={handleGenerateIntelligence}
                  disabled={isLoading}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#3D5AFE] px-4 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#3D5AFE]/20 transition-shadow hover:shadow-[0_0_15px_rgba(61,90,254,0.5)] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="h-4 w-4" />
                  Generate Intelligence
                </motion.button>
              </div>
            </div>
          </aside>

          {/* Main Dashboard Section */}
          <motion.div
            className="lg:col-span-9 space-y-8"
            initial="hidden"
            animate="visible"
            variants={dashboardVariants}
          >
            {/* Top Row: Metrics Cards */}
            <div className="grid gap-4 md:grid-cols-3">
              {isLoading ? (
                <>
                  <MetricSkeleton />
                  <MetricSkeleton />
                  <MetricSkeleton />
                </>
              ) : (
                <>
                  {/* Predicted Clearance */}
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="glass glass-dark p-6 rounded-3xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-xl shadow-lg shadow-blue-900/5 dark:shadow-2xl dark:shadow-black/60 transition-all duration-300"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Predicted Clearance</p>
                      <div className="rounded-xl bg-[#3D5AFE]/15 p-2 text-[#3D5AFE]">
                        <Timer className="h-5 w-5" />
                      </div>
                    </div>
                    <p className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                      <Counter to={currentMetrics.clearance} unit="min" />
                    </p>
                  </motion.div>

                  {/* Jurisdiction */}
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="glass glass-dark p-6 rounded-3xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-xl shadow-lg shadow-blue-900/5 dark:shadow-2xl dark:shadow-black/60 transition-all duration-300"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Jurisdiction</p>
                      <div className="rounded-xl bg-[#3D5AFE]/15 p-2 text-[#3D5AFE]">
                        <Building2 className="h-5 w-5" />
                      </div>
                    </div>
                    <p className="font-display text-lg font-bold text-slate-900 dark:text-white">{currentMetrics.jurisdiction}</p>
                  </motion.div>

                  {/* Status */}
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="glass glass-dark p-6 rounded-3xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-xl shadow-lg shadow-blue-900/5 dark:shadow-2xl dark:shadow-black/60 transition-all duration-300"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</p>
                      <div className="rounded-xl bg-[#3D5AFE]/15 p-2 text-[#3D5AFE]">
                        <Siren className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${statusColors[currentMetrics.status]}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse-soft" />
                        {currentMetrics.status}
                      </span>
                    </div>
                  </motion.div>
                </>
              )}
            </div>

            {/* Bottom Row: Map Container & Response Playbook */}
            <div className="grid gap-6 xl:grid-cols-12 items-stretch">

              {/* Map Container */}
              <section className="xl:col-span-7 flex flex-col">
                <div className="glass glass-dark p-5 rounded-3xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-xl shadow-lg shadow-blue-900/5 dark:shadow-2xl dark:shadow-black/60 flex-1 flex flex-col min-h-[440px] relative overflow-hidden">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Cascading Gridlock Map</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Real-time simulation nodes in Bangalore</p>
                    </div>
                    <span className="rounded-2xl border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs font-bold text-red-500 flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                      Live Feed
                    </span>
                  </div>

                  <div className="relative flex-1 rounded-2xl overflow-hidden border border-white/70 dark:border-white/10 h-[320px]">
                    <MapContainer
                      center={[12.9716, 77.5946]}
                      zoom={11}
                      scrollWheelZoom={true}
                      style={{ height: "320px", width: "100%" }}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />

                      {/* FlyTo Controller Component */}
                      <MapController
                        center={currentMetrics.epicenter}
                        zoom={currentMetrics.zoom}
                        isLoaded={isLoaded && !isLoading}
                      />

                      {/* Map Hotspots / Epicenters */}
                      {isLoaded && !isLoading && (
                        <>
                          <Marker position={currentMetrics.epicenter} icon={radarIcon}>
                            <Popup>
                              <div className="text-xs p-1 font-sans">
                                <p className="text-red-500 font-extrabold uppercase tracking-wider text-[10px] mb-1">Epicenter Hotspot</p>
                                <p className="text-slate-800 dark:text-slate-800 font-bold">{eventType}</p>
                                <p className="text-slate-500 dark:text-slate-500 text-[10px] mt-0.5">{corridor}</p>
                              </div>
                            </Popup>
                          </Marker>

                          {/* Secondary Cascading Gridlock Markers */}
                          {currentMetrics.staticMarkers.map((marker, index) => (
                            <Marker key={index} position={marker.pos} icon={cascadeIcon}>
                              <Popup>
                                <div className="text-xs p-1 font-sans">
                                  <p className="text-amber-500 font-extrabold uppercase tracking-wider text-[10px] mb-1">Cascading Gridlock</p>
                                  <p className="text-slate-800 dark:text-slate-800 font-bold">{marker.name}</p>
                                </div>
                              </Popup>
                            </Marker>
                          ))}
                        </>
                      )}
                    </MapContainer>

                    {/* Loader Spinner Overlay for Map */}
                    {isLoading && (
                      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-[1000] flex items-center justify-center text-white">
                        <div className="text-center space-y-3">
                          <Cpu className="h-10 w-10 text-[#3D5AFE] animate-spin mx-auto" />
                          <p className="text-sm font-semibold tracking-wide">Recalculating routing propagation...</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* LLM Response Playbook */}
              <section className="xl:col-span-5 flex flex-col">
                <div className="glass glass-dark p-6 rounded-3xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-xl shadow-lg shadow-blue-900/5 dark:shadow-2xl dark:shadow-black/60 flex-1 flex flex-col justify-between">
                  <div className="mb-4">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#3D5AFE] animate-pulse" />
                      AI Response Playbook
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">LLM-synthesized action logs for emergency deployment</p>
                  </div>

                  {isLoading ? (
                    <PlaybookSkeleton />
                  ) : (
                    <div className="space-y-3.5 flex-1 overflow-y-auto pr-1">
                      {/* Barricading */}
                      <div className="p-4 rounded-2xl border border-red-200/50 dark:border-red-500/10 bg-white/30 dark:bg-red-500/5 transition-all duration-300">
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                            <TrafficCone className="h-4 w-4" />
                            <span className="text-sm font-bold">Barricading</span>
                          </div>
                          <span className="rounded-full border border-red-500/20 bg-red-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-red-500 shadow-[0_0_8px_rgba(239,68,68,0.1)]">
                            Deploy Hard
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 font-medium">
                          <StreamingText key={`${generationKey}-barr`} text={playbookData.barricading} active={!isLoading} />
                        </p>
                      </div>

                      {/* Manpower */}
                      <div className="p-4 rounded-2xl border border-amber-200/50 dark:border-amber-500/10 bg-white/30 dark:bg-amber-500/5 transition-all duration-300">
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                            <Users className="h-4 w-4" />
                            <span className="text-sm font-bold">Manpower</span>
                          </div>
                          <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.1)]">
                            Personnel
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 font-medium">
                          <StreamingText key={`${generationKey}-man`} text={playbookData.manpower} active={!isLoading} />
                        </p>
                      </div>

                      {/* Diversion */}
                      <div className="p-4 rounded-2xl border border-emerald-200/50 dark:border-emerald-500/10 bg-white/30 dark:bg-emerald-500/5 transition-all duration-300">
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                            <Route className="h-4 w-4" />
                            <span className="text-sm font-bold">Diversion</span>
                          </div>
                          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.1)]">
                            Detour Active
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 font-medium">
                          <StreamingText key={`${generationKey}-div`} text={playbookData.diversion} active={!isLoading} />
                        </p>
                      </div>

                      {/* Timeline */}
                      <div className="p-4 rounded-2xl border border-blue-200/50 dark:border-blue-500/10 bg-white/30 dark:bg-blue-500/5 transition-all duration-300">
                        <div className="mb-2 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                            <Clock3 className="h-4 w-4" />
                            <span className="text-sm font-bold">Timeline</span>
                          </div>
                          <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.1)]">
                            Response Loop
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 font-medium">
                          <StreamingText key={`${generationKey}-time`} text={playbookData.timeline} active={!isLoading} />
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </section>

            </div>
          </motion.div>

        </div>
      </main>
    </div>
  );
}
