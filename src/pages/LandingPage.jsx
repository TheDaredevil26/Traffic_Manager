import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  ChevronRight,
  Map,
  Radio,
  Sparkles,
  TrafficCone,
  Zap,
  Sun,
  Moon,
} from "lucide-react";
import { useInView, useTypewriter } from "../hooks/useAnimations";

const TYPEWRITER_PHRASES = [
  "Predict cascading gridlock before it spreads.",
  "Orchestrate barricades, manpower, and diversions.",
  "Turn sensor noise into actionable playbooks.",
];

const ROADMAP = [
  {
    step: "01",
    title: "Hotspot Log",
    icon: Radio,
    color: "from-blue-500 to-indigo-500",
    badge: "Ingest",
    description:
      "Live feeds from cameras, Waze-style probes, and incident reports are normalized into a unified hotspot stream.",
    detail: "Sensor fusion · geospatial clustering · anomaly tagging",
  },
  {
    step: "02",
    title: "ML Forecast",
    icon: BrainCircuit,
    color: "from-violet-500 to-purple-500",
    badge: "Predict",
    description:
      "Gradient-boosted and sequence models estimate corridor pressure and clearance windows for the next 30–90 minutes.",
    detail: "Time-of-day priors · event embeddings · confidence bands",
  },
  {
    step: "03",
    title: "Cascade Engine",
    icon: Map,
    color: "from-amber-500 to-orange-500",
    badge: "Simulate",
    description:
      "Graph propagation simulates how a single bottleneck ripples through adjacent junctions, signals, and feeder roads.",
    detail: "Network topology · queue spillback · signal coupling",
  },
  {
    step: "04",
    title: "Playbook",
    icon: Sparkles,
    color: "from-emerald-500 to-teal-500",
    badge: "Act",
    description:
      "An LLM synthesizes barricading, manpower, diversion routes, and a phased timeline tailored to jurisdiction rules.",
    detail: "Barricading · manpower · diversion · timeline",
  },
];

const FEATURES = [
  {
    title: "Glass Command UI",
    body: "A glassmorphism dashboard built for ops centers — readable under stress, responsive on any screen.",
  },
  {
    title: "Scenario Controls",
    body: "Dial in event type, corridor, and time-of-day to stress-test response plans before rush hour hits.",
  },
  {
    title: "Live Map Overlay",
    body: "Mount Leaflet or Folium layers for hotspot density, pressure contours, and signal impact zones.",
  },
];

export default function LandingPage() {
  const typed = useTypewriter(TYPEWRITER_PHRASES);
  const [roadmapRef, roadmapVisible] = useInView(0.1);
  const [featuresRef, featuresVisible] = useInView(0.15);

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

  return (
    <div className="min-h-screen transition-colors duration-300 bg-gradient-to-br from-[#EAF2FB] via-[#EEF0FA] to-[#F3E9F7] text-slate-800 dark:from-black dark:via-gray-900 dark:to-blue-950 dark:text-slate-200">
      {/* Ambient blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-float absolute -left-20 top-24 h-72 w-72 rounded-full bg-[#3D5AFE]/10 blur-3xl" />
        <div
          className="animate-float absolute right-0 top-1/3 h-96 w-96 rounded-full bg-fuchsia-300/20 blur-3xl"
          style={{ animationDelay: "1.5s" }}
        />
        <div
          className="animate-float absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-sky-300/20 blur-3xl"
          style={{ animationDelay: "3s" }}
        />
      </div>

      {/* Nav */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <div className="glass glass-dark flex items-center gap-3 rounded-2xl px-4 py-2.5 opacity-0 animate-fade-up">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3D5AFE]/15 text-[#3D5AFE]">
            <TrafficCone className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-bold text-slate-900 dark:text-white">CitySync Command</span>
        </div>

        <div className="flex items-center gap-3 opacity-0 animate-fade-up animate-delay-100">
          <nav className="glass glass-dark hidden items-center gap-6 rounded-2xl px-5 py-2.5 sm:flex">
            <a href="#roadmap" className="text-sm font-medium text-slate-600 dark:text-slate-300 transition hover:text-[#3D5AFE]">
              How it works
            </a>
            <a href="#features" className="text-sm font-medium text-slate-600 dark:text-slate-300 transition hover:text-[#3D5AFE]">
              Features
            </a>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3D5AFE] transition hover:gap-2"
            >
              Open Dashboard
              <ChevronRight className="h-4 w-4" />
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            className="glass glass-dark flex h-10 w-10 items-center justify-center rounded-2xl border border-white/60 bg-white/70 shadow-sm transition hover:scale-[1.02] hover:bg-white/90 dark:border-white/10 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200"
          >
            {theme === "dark" ? (
              <Sun className="h-4.5 w-4.5 text-amber-400" />
            ) : (
              <Moon className="h-4.5 w-4.5 text-[#3D5AFE]" />
            )}
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#3D5AFE]/20 bg-[#3D5AFE]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#3D5AFE] opacity-0 animate-fade-up">
              <Zap className="h-3.5 w-3.5" />
              AI-Driven Traffic Intelligence
            </p>

            <h1
              className="font-display text-4xl font-bold leading-tight tracking-tight opacity-0 animate-fade-up animate-delay-100 sm:text-5xl lg:text-6xl text-slate-900 dark:text-white"
            >
              Command center for{" "}
              <span className="bg-gradient-to-r from-[#3D5AFE] to-violet-500 bg-clip-text text-transparent">
                urban flow
              </span>
            </h1>

            <p className="mt-6 min-h-[4.5rem] text-lg leading-relaxed text-slate-600 dark:text-slate-300 opacity-0 animate-fade-up animate-delay-200 sm:text-xl">
              <span className="typewriter-cursor">{typed}</span>
            </p>

            <div className="mt-8 flex flex-wrap gap-4 opacity-0 animate-fade-up animate-delay-300">
              <Link
                to="/dashboard"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#3D5AFE] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#3D5AFE]/30 transition hover:scale-[1.03] hover:shadow-xl hover:shadow-[#3D5AFE]/40"
              >
                Launch Command Dashboard
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
              <a
                href="#roadmap"
                className="glass glass-dark inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:scale-[1.02] hover:bg-white/80"
              >
                View Simulation Roadmap
              </a>
            </div>

            <div className="mt-10 grid grid-cols-4 gap-4 opacity-0 animate-fade-up animate-delay-400">
              {[
                { label: "Corridors", value: "48+" },
                { label: "Forecast window", value: "90 min" },
                { label: "Response time", value: "< 2s" },
                { label: "Cascade Depth", value: "7" }
              ].map((stat) => (
                <div key={stat.label} className="glass glass-dark rounded-xl p-3 text-center">
                  <p className="font-display text-xl font-bold text-[#3D5AFE]">{stat.value}</p>
                  <p className="text-xs text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative opacity-0 animate-fade-up animate-delay-500 pb-6">
            <div className="glass glass-dark animate-float rounded-3xl p-6 shadow-xl shadow-blue-900/10">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-display text-sm font-bold">Simulation Preview</span>
                <span className="animate-pulse-soft rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-600">
                  Live
                </span>
              </div>

              <div className="space-y-3">
                {ROADMAP.map((item, i) => (
                  <div
                    key={item.step}
                    className="flex items-center gap-3 rounded-xl border border-white/60 bg-white/50 p-3 transition hover:scale-[1.01] hover:bg-white/70"
                    style={{ animationDelay: `${600 + i * 120}ms` }}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.color} text-white shadow-md`}
                    >
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-semibold">{item.title}</p>
                      <p className="truncate text-xs text-slate-500">{item.detail}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-500">
                      {item.badge}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-200/80">
                <div className="roadmap-line h-full w-3/4 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section id="roadmap" ref={roadmapRef} className="relative z-10 mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div
          className={`text-center transition-all duration-700 ${roadmapVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
            }`}
        >
          <p className="text-sm font-semibold uppercase tracking-wider text-[#3D5AFE]">Simulation Pipeline</p>
          <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl text-slate-900 dark:text-white">From sensor ping to street action</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
            CitySync runs a four-stage pipeline — each stage feeds the next, producing a coordinated response playbook.
          </p>
        </div>

        <div className="relative mt-16">
          {/* Horizontal connector (desktop) */}
          <div className="absolute left-0 right-0 top-8 hidden h-0.5 bg-slate-200 lg:block">
            <div
              className={`roadmap-line h-full rounded-full transition-all duration-[2000ms] ease-out ${roadmapVisible ? "w-full" : "w-0"
                }`}
            />
          </div>

          <div className="grid gap-8 lg:grid-cols-4">
            {ROADMAP.map((item, i) => (
              <article
                key={item.step}
                className={`relative transition-all duration-700 ${roadmapVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
                  }`}
                style={{ transitionDelay: `${200 + i * 150}ms` }}
              >
                {/* Vertical connector (mobile) */}
                {i < ROADMAP.length - 1 && (
                  <div className="absolute left-6 top-20 h-[calc(100%+2rem)] w-0.5 bg-gradient-to-b from-[#3D5AFE]/40 to-transparent lg:hidden" />
                )}

                <div className="glass glass-dark group rounded-2xl p-5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10">
                  <div className="mb-4 flex items-center gap-3">
                    <div
                      className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-white shadow-lg transition group-hover:scale-110`}
                    >
                      <item.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Step {item.step}
                      </span>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
                    </div>
                  </div>

                  <span
                    className={`mb-3 inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${i === 0
                        ? "border-blue-300/60 bg-blue-500/10 text-blue-700"
                        : i === 1
                          ? "border-violet-300/60 bg-violet-500/10 text-violet-700"
                          : i === 2
                            ? "border-amber-300/60 bg-amber-500/10 text-amber-700"
                            : "border-emerald-300/60 bg-emerald-500/10 text-emerald-700"
                      }`}
                  >
                    {item.badge}
                  </span>

                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.description}</p>
                  <p className="mt-3 text-xs font-medium text-slate-400 dark:text-slate-500">{item.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" ref={featuresRef} className="relative z-10 mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <div
              key={feature.title}
              className={`glass glass-dark rounded-2xl p-6 transition-all duration-700 hover:-translate-y-1 ${featuresVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                }`}
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{feature.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <div className="glass glass-dark overflow-hidden rounded-3xl p-8 text-center sm:p-12">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#3D5AFE]/5 via-violet-500/5 to-fuchsia-500/5" />
          <h2 className="font-display relative text-2xl font-bold sm:text-3xl text-slate-900 dark:text-white">Ready to run the simulation?</h2>
          <p className="relative mx-auto mt-3 max-w-lg text-slate-600 dark:text-slate-300">
            Configure a corridor scenario and generate an AI playbook in the command dashboard.
          </p>
          <Link
            to="/dashboard"
            className="relative mt-6 inline-flex items-center gap-2 rounded-xl bg-[#3D5AFE] px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#3D5AFE]/30 transition hover:scale-[1.03] hover:shadow-xl"
          >
            Enter Command Center
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/40 dark:border-white/10 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        CitySync Command · AI-Driven Congestion Predictor
      </footer>
    </div>
  );
}
