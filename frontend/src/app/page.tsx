"use client";

import { useEffect, useState } from "react";
import { api, isApiConfigured, DashboardSummary, Prediction, WeatherData, NDWIAnalysis, SprayResult } from "@/lib/api";
import { DEMO_LABEL, demoSummary, demoPrediction, demoWeather, demoNdwi, demoSpray } from "@/lib/demo";
import dynamic from "next/dynamic";

const RiskMap = dynamic(() => import("@/components/RiskMap"), { ssr: false });
const ForecastChart = dynamic(() => import("@/components/ForecastChart"), { ssr: false });

function RiskGauge({ score }: { score: number | null }) {
  if (score === null) return <div className="text-4xl font-bold text-slate-600">--</div>;
  const color = score >= 70 ? "text-red-500" : score >= 50 ? "text-orange-500" : score >= 30 ? "text-yellow-500" : "text-emerald-500";
  const label = score >= 70 ? "CRITICAL" : score >= 50 ? "HIGH" : score >= 30 ? "MODERATE" : "LOW";
  return (
    <div className="text-center">
      <div className={`text-5xl font-black ${color}`}>{Math.round(score)}</div>
      <div className={`text-sm font-bold mt-1 ${color}`}>{label}</div>
      <div className="text-xs text-slate-500 mt-1">Risk Score (0-100)</div>
    </div>
  );
}

const KPI_COLORS: Record<string, string> = {
  emerald: "text-emerald-400",
  yellow: "text-yellow-400",
  orange: "text-orange-400",
  blue: "text-blue-400",
  purple: "text-purple-400",
  teal: "text-teal-400",
  red: "text-red-400",
};

function KPICard({ label, value, sub, color = "emerald" }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <p className="text-xs text-slate-500 uppercase tracking-wider">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${KPI_COLORS[color] || KPI_COLORS.emerald}`}>{value}</p>
      {sub && <p className="text-xs text-slate-600 mt-0.5">{sub}</p>}
    </div>
  );
}

function WeatherWidget({ weather, demo = false }: { weather: WeatherData | null; demo?: boolean }) {
  if (!weather || weather.status === "error") {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
        <h3 className="text-sm font-medium text-slate-400 mb-2">Weather (OpenWeatherMap)</h3>
        <p className="text-xs text-amber-400">API key not configured. Set WEATHER_API_KEY in .env</p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <h3 className="text-sm font-medium text-slate-400 mb-3">{demo ? "Weather - demo snapshot" : "Live Weather - Sadar Cantt"}</h3>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-slate-500">Temperature</p>
          <p className="text-xl font-bold text-orange-400">{weather.temperature}C</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Humidity</p>
          <p className="text-xl font-bold text-blue-400">{weather.humidity}%</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Rain (1h)</p>
          <p className="text-xl font-bold text-cyan-400">{weather.rain_1h || 0} mm</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Wind</p>
          <p className="text-xl font-bold text-teal-400">{weather.wind_speed} m/s</p>
        </div>
      </div>
      <p className="text-xs text-slate-600 mt-2">{weather.weather_desc} | {weather.source}</p>
    </div>
  );
}

function NDWIWidget({ ndwi, demo = false }: { ndwi: NDWIAnalysis | null; demo?: boolean }) {
  if (!ndwi) return null;
  const a = ndwi.analysis;
  const riskColor = a.breeding_risk === "critical" ? "text-red-500" : a.breeding_risk === "high" ? "text-orange-500" : a.breeding_risk === "moderate" ? "text-yellow-500" : "text-emerald-500";
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <h3 className="text-sm font-medium text-slate-400 mb-3">
        {demo ? "NDWI Water Analysis - demo snapshot" : "NDWI Water Analysis (MOSDAC/Sentinel-2)"}
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-slate-500">Water Class</p>
          <p className="text-sm font-bold text-cyan-400 capitalize">{a.water_class.replace("_", " ")}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">NDWI Mean</p>
          <p className="text-sm font-bold text-blue-400">{a.ndwi_mean}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Stagnant Area</p>
          <p className="text-sm font-bold text-red-400">{(a.stagnant_area_pct * 100).toFixed(1)}%</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Persistence</p>
          <p className="text-sm font-bold text-purple-400">{a.persistence_days} days</p>
        </div>
      </div>
      <div className="mt-3 pt-2 border-t border-slate-800">
        <p className="text-xs text-slate-500">Breeding Risk</p>
        <p className={`text-lg font-black ${riskColor} uppercase`}>{a.breeding_risk}</p>
      </div>
    </div>
  );
}

function SprayWidget({ spray, onOptimize, loading, demo = false }: { spray: SprayResult | null; onOptimize: () => void; loading: boolean; demo?: boolean }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-slate-400">
          {demo ? "Spray Route Preview (demo)" : "Spray Route Optimization (OR-Tools)"}
        </h3>
        <button onClick={onOptimize} disabled={loading}
          className="px-3 py-1 text-xs bg-emerald-600 hover:bg-emerald-500 rounded disabled:opacity-50">
          {loading ? "Optimizing..." : demo ? "Show Demo Routes" : "Optimize Routes"}
        </button>
      </div>
      {spray ? (
        <div>
          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="text-center">
              <p className="text-lg font-bold text-emerald-400">{spray.total_distance_km} km</p>
              <p className="text-xs text-slate-500">Distance</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-blue-400">{spray.total_fuel_liters} L</p>
              <p className="text-xs text-slate-500">Fuel</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-yellow-400">Rs {spray.estimated_cost_inr}</p>
              <p className="text-xs text-slate-500">Cost</p>
            </div>
          </div>
          {spray.routes.map((r, i) => (
            <div key={i} className="text-xs text-slate-400 mb-1">
              <span className="font-bold text-emerald-400">{r.vehicle_id}</span>: {r.stops.map(s => s.name).join(" -> ")} ({r.distance_km} km)
            </div>
          ))}
          <p className="text-xs text-slate-600 mt-2">Status: {spray.solver_status} | Vehicles: {spray.vehicles_used} | Time: ~{spray.estimated_time_hours}h</p>
          {demo && <p className="text-xs text-amber-400 mt-2">Illustrative route only. Connect the research API for a real OR-Tools solve.</p>}
        </div>
      ) : (
        <p className="text-xs text-slate-600">Click optimize to generate fogging routes for Sadar Cantt hotspots</p>
      )}
    </div>
  );
}

function CitizenWidget({ reportSubmitted, demoMode = false }: { reportSubmitted: boolean; demoMode?: boolean }) {
  const [form, setForm] = useState({ report_type: "mosquito", severity: 3, mosquito_density: 2 });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSubmit = async () => {
    if (demoMode) {
      setResult({ error: "Demo preview: connect the backend API to submit a report." });
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitReport({
        ...form,
        latitude: 26.85 + (Math.random() - 0.5) * 0.02,
        longitude: 80.94 + (Math.random() - 0.5) * 0.02,
      });
      setResult(res);
    } catch (e: any) {
      setResult({ error: e.message });
    }
    setSubmitting(false);
  };

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <h3 className="text-sm font-medium text-slate-400 mb-3">Citizen Report (YOLOv11 Analysis)</h3>
      {demoMode && (
        <p className="text-xs text-amber-400 mb-2">Demo preview - report submission is disabled until the API is connected.</p>
      )}
      <div className="space-y-2">
        <select value={form.report_type} onChange={e => setForm(f => ({ ...f, report_type: e.target.value }))}
          className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-sm text-white">
          <option value="mosquito">Mosquito Sighting</option>
          <option value="water_logging">Water Logging</option>
          <option value="drain">Open Drain</option>
          <option value="garbage">Garbage Dump</option>
        </select>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-slate-500">Severity (1-5)</label>
            <input type="range" min="1" max="5" value={form.severity}
              onChange={e => setForm(f => ({ ...f, severity: +e.target.value }))}
              className="w-full" />
            <p className="text-center text-xs text-emerald-400">{form.severity}</p>
          </div>
          <div>
            <label className="text-xs text-slate-500">Mosquito Density</label>
            <input type="range" min="1" max="5" value={form.mosquito_density}
              onChange={e => setForm(f => ({ ...f, mosquito_density: +e.target.value }))}
              className="w-full" />
            <p className="text-center text-xs text-orange-400">{form.mosquito_density}</p>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={submitting || demoMode}
          className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 rounded text-sm disabled:opacity-50">
          {demoMode ? "Backend required for reports" : submitting ? "Submitting..." : "Submit Report"}
        </button>
        {result && (
          <div className={`text-xs p-2 rounded ${result.error ? "bg-red-900/30 text-red-400" : "bg-emerald-900/30 text-emerald-400"}`}>
            {result.error ? result.error : `Report #${result.report_id} submitted. CV analysis: ${result.cv_result?.risk_level || "queued"}`}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [ndwi, setNdwi] = useState<NDWIAnalysis | null>(null);
  const [spray, setSpray] = useState<SprayResult | null>(null);
  const [sprayLoading, setSprayLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [demoMode, setDemoMode] = useState(!isApiConfigured);

  const applyDemoData = () => {
    setSummary(demoSummary);
    setPrediction(demoPrediction);
    setWeather(demoWeather);
    setNdwi(demoNdwi);
    setDemoMode(true);
  };

  const loadData = async () => {
    // No API URL at build time: show the labelled UI preview immediately.
    if (!isApiConfigured) {
      applyDemoData();
      setError(null);
      setLastRefresh(new Date());
      setLoading(false);
      return;
    }

    try {
      const [sum, pred, w, n] = await Promise.allSettled([
        api.getDashboard(),
        api.getPrediction(),
        api.getWeather(),
        api.getNDWI(),
      ]);
      let usedDemo = false;

      if (sum.status === "fulfilled") setSummary(sum.value);
      else { setSummary(demoSummary); usedDemo = true; }

      if (pred.status === "fulfilled") setPrediction(pred.value);
      else { setPrediction(demoPrediction); usedDemo = true; }

      if (w.status === "fulfilled") setWeather(w.value);
      else { setWeather(demoWeather); usedDemo = true; }

      if (n.status === "fulfilled") setNdwi(n.value);
      else { setNdwi(demoNdwi); usedDemo = true; }

      setDemoMode(usedDemo);
      setError(usedDemo ? "Backend API is unreachable. Showing clearly-labelled demo data." : null);
      setLastRefresh(new Date());
    } catch (e: any) {
      applyDemoData();
      setError(e?.message || "Backend API is unreachable.");
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);
  useEffect(() => {
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleOptimize = async () => {
    if (demoMode || !isApiConfigured) {
      setSpray(demoSpray);
      return;
    }
    setSprayLoading(true);
    try {
      const result = await api.optimizeSpray(2);
      setSpray(result);
    } catch (e: any) {
      console.error(e);
      setSpray(demoSpray);
    }
    setSprayLoading(false);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🦟</div>
          <p className="text-emerald-400 text-lg font-medium">Loading MosquiSense AI...</p>
          <p className="text-slate-500 text-sm mt-2">Preparing the research dashboard</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
      <header className="mb-6 border-b border-slate-800 pb-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs uppercase tracking-widest text-emerald-400">Research prototype &bull; Sadar Cantt, Lucknow</p>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wider ${
                demoMode
                  ? "border-amber-700 bg-amber-950/60 text-amber-300"
                  : "border-emerald-700 bg-emerald-950/60 text-emerald-300"
              }`}>
                {demoMode ? "DEMO PREVIEW" : "API CONNECTED"}
              </span>
            </div>
            <h1 className="mt-1 text-3xl font-bold text-white">
              MosquiSense <span className="text-emerald-400">AI</span> Dashboard
            </h1>
            <p className="mt-1 max-w-3xl text-sm text-slate-400">
              Ward SC-001 &bull; municipal surveillance, field entomology and research views &bull; 15-day outbreak
              forecasting is a development target, not a validated result
            </p>
          </div>
          <div className="text-left lg:text-right">
            <p className="text-xs text-slate-500">Last refresh</p>
            <p className="text-xs text-slate-400">{lastRefresh.toLocaleTimeString()}</p>
            <p className="text-xs text-slate-600 mt-1">Auto-refresh: 60s</p>
          </div>
        </div>
      </header>

      <div className="mb-4 rounded-lg border border-slate-700 bg-slate-900/80 p-3 text-xs leading-relaxed text-slate-300">
        <strong className="text-slate-100">Research integrity notice:</strong> heuristic scores on this page are not
        calibrated disease probabilities and must not be used for public-health action, spraying decisions or official
        outbreak communication. Human verification and authorised stakeholder review are required.
      </div>

      {demoMode && (
        <div className="mb-4 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
          <strong>UI preview mode.</strong> The research API is not connected, so every value below is clearly-labelled
          synthetic demo data ({DEMO_LABEL}). Nothing here is a live satellite observation, field measurement or model
          prediction. Set <code className="rounded bg-amber-900/50 px-1">NEXT_PUBLIC_API_URL</code> after deploying the
          backend to switch to live mode.
        </div>
      )}

      {error && !demoMode && (
        <div className="mb-4 p-3 bg-red-900/30 border border-red-800 rounded text-red-400 text-sm">
          API Error: {error}
        </div>
      )}

      {/* KPI Cards */}
      <section className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <KPICard label="Risk Index" value={summary?.kpi.risk_score !== null && summary?.kpi.risk_score !== undefined ? Math.round(summary.kpi.risk_score) : "--"} sub={demoMode ? "demo value" : "heuristic 0-100"} color={summary && summary.kpi.risk_score && summary.kpi.risk_score > 50 ? "red" : "emerald"} />
        <KPICard label="Outbreak Prob" value={summary?.kpi.outbreak_probability !== null && summary?.kpi.outbreak_probability !== undefined ? `${(summary.kpi.outbreak_probability * 100).toFixed(1)}%` : "--"} sub={demoMode ? "demo value" : "15-day target"} color="yellow" />
        <KPICard label="Active Hotspots" value={summary?.kpi.active_hotspots || 0} sub="Sadar Cantt area" color="orange" />
        <KPICard label="Citizen Reports" value={summary?.kpi.citizen_reports_total || 0} sub={`${summary?.kpi.mosquito_reports || 0} mosquito`} color="blue" />
        <KPICard label="Predictions" value={summary?.kpi.predictions_run || 0} sub="Historical runs" color="purple" />
        <KPICard label="Model" value={demoMode ? "DEMO" : "v1.0"} sub={summary?.kpi.model_version || "ensemble"} color="teal" />
      </section>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column — Map + Weather */}
        <div className="lg:col-span-2 space-y-6">
          <RiskMap />
          <WeatherWidget weather={weather} demo={demoMode} />
          <ForecastChart prediction={prediction} demo={demoMode} />
        </div>

        {/* Right Column — NDWI, Spray, Citizen */}
        <div className="space-y-6">
          <NDWIWidget ndwi={ndwi} demo={demoMode} />
          <SprayWidget spray={spray} onOptimize={handleOptimize} loading={sprayLoading} demo={demoMode} />
          <CitizenWidget reportSubmitted={false} demoMode={demoMode} />
        </div>
      </div>

      {/* Model Breakdown */}
      {prediction && (
        <section className="mt-6 rounded-lg border border-slate-800 bg-slate-900 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-medium text-slate-400">Ensemble Model Breakdown</h3>
            <span className={`rounded px-2 py-0.5 text-[10px] font-bold tracking-wide ${
              demoMode ? "bg-amber-900/50 text-amber-300" : "bg-slate-800 text-slate-400"
            }`}>
              {demoMode ? "DEMO VALUES - NOT MODEL OUTPUTS" : "HEURISTIC - NOT VALIDATED"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500">CatBoost (40%)</p>
              <p className="text-lg font-bold text-emerald-400">{(prediction.model_breakdown.catboost_probability * 100).toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">TFT 15-day (35%)</p>
              <p className="text-lg font-bold text-blue-400">{(prediction.model_breakdown.tft_probability_15d * 100).toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">NDWI Signal (25%)</p>
              <p className="text-lg font-bold text-cyan-400">{(prediction.model_breakdown.ndwi_signal * 100).toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Ensemble Output</p>
              <p className="text-lg font-bold text-yellow-400">{(prediction.outbreak_probability * 100).toFixed(1)}%</p>
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xs text-slate-500 mb-1">Top Feature Drivers</p>
            <div className="flex gap-2 flex-wrap">
              {prediction.top_drivers.map((d, i) => (
                <span key={i} className="px-2 py-0.5 bg-slate-800 rounded text-xs text-slate-300">
                  {d.feature}: {(d.impact * 100).toFixed(0)}%
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      <footer className="mt-8 border-t border-slate-800 pt-4 pb-2 text-xs text-slate-500">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <p>
            MosquiSense AI &bull; P0 stabilisation release &bull; Research use only &bull; Sadar Cantt pilot
            boundaries and permissions pending
          </p>
          <div className="flex flex-wrap gap-4">
            <a className="text-emerald-400 hover:underline" href="https://github.com/BEunique564/mosqui_sense.ai">GitHub repository</a>
            <a className="text-emerald-400 hover:underline" href="https://github.com/BEunique564/mosqui_sense.ai/blob/main/docs/research/P0_STABILIZATION_AND_BACKLOG.md">Research backlog</a>
            <a className="text-emerald-400 hover:underline" href="https://github.com/BEunique564/mosqui_sense.ai/blob/main/docs/ARCHITECTURE.md">Architecture</a>
          </div>
        </div>
      </footer>
      </div>
    </main>
  );
}
