import type {
  DashboardSummary,
  NDWIAnalysis,
  Prediction,
  SprayResult,
  WeatherData,
} from "./api";

/**
 * Clearly-labelled synthetic values used only to preview the dashboard UI
 * when the research API is not connected. These are NOT observations,
 * predictions or field measurements and must never be presented as such.
 */
export const DEMO_LABEL = "DEMO / SYNTHETIC - NOT A PREDICTION";

const generatedAt = new Date().toISOString();

export const demoSummary: DashboardSummary = {
  location: "Sadar Cantt, Lucknow (UI preview)",
  ward: {
    code: "SC-001",
    name: "Sadar Cantt",
    population: 0,
    center: { lat: 26.8467, lon: 80.9462 },
  },
  kpi: {
    risk_score: 56,
    outbreak_probability: 0.44,
    breeding_risk: "high",
    active_hotspots: 8,
    citizen_reports_total: 27,
    mosquito_reports: 18,
    waterlogging_reports: 9,
    model_version: "demo-synthetic-not-validated",
    predictions_run: 14,
  },
  weather: {
    status: "demo",
    source: DEMO_LABEL,
    temperature: 31.4,
    humidity: 78,
    rainfall_mm: 2.1,
    weather_main: "Clouds",
    weather_desc: "Partly cloudy (demo)",
    timestamp: generatedAt,
  },
  ndwi: {
    water_class: "stagnant",
    stagnant_area_pct: 0.34,
    breeding_risk: "high",
    persistence_days: 9,
  },
  satellite_status: {
    mosdac_api_available: false,
    credentials_configured: false,
    mode: "demo",
  },
  timestamp: generatedAt,
};

const horizon = [0.34, 0.36, 0.39, 0.42, 0.44, 0.47, 0.49, 0.52, 0.54, 0.51, 0.48, 0.45, 0.43, 0.41, 0.39];

export const demoPrediction: Prediction = {
  ward_code: "SC-001",
  ward_name: "Sadar Cantt",
  risk_score: 56,
  outbreak_probability: 0.44,
  breeding_risk: "high",
  horizon_15d: horizon.map((probability, index) => ({ day: index + 1, probability })),
  model_version: "demo-synthetic-not-validated",
  top_drivers: [
    { feature: "rain_7d_mm", impact: 0.28 },
    { feature: "ndwi_persistence", impact: 0.24 },
    { feature: "humidity", impact: 0.19 },
    { feature: "temperature", impact: 0.16 },
    { feature: "citizen_reports", impact: 0.13 },
  ],
  model_breakdown: {
    catboost_probability: 0.41,
    tft_probability_15d: 0.48,
    ndwi_signal: 0.43,
    weights: { catboost: 0.4, tft: 0.35, ndwi: 0.25 },
  },
  features_used: {},
  timestamp: generatedAt,
};

export const demoWeather: WeatherData = {
  status: "demo",
  source: DEMO_LABEL,
  temperature: 31.4,
  humidity: 78,
  rainfall_mm: 2.1,
  rain_1h: 0.4,
  wind_speed: 3.2,
  weather_main: "Clouds",
  weather_desc: "Partly cloudy (demo)",
  timestamp: generatedAt,
};

export const demoNdwi: NDWIAnalysis = {
  ward_code: "SC-001",
  ward_name: "Sadar Cantt",
  analysis: {
    ndwi_mean: 0.27,
    water_class: "stagnant",
    persistence_days: 9,
    stagnant_area_pct: 0.34,
    water_persistence_index: 0.61,
    breeding_risk: "high",
  },
  history_count: 0,
  latest_records: [],
};

export const demoSpray: SprayResult = {
  routes: [
    {
      vehicle_id: "DEMO-V1",
      stops: [
        { hotspot_id: "H1", name: "Sadar Bazaar", lat: 26.845, lon: 80.935 },
        { hotspot_id: "H2", name: "Nehru Road", lat: 26.848, lon: 80.94 },
        { hotspot_id: "H3", name: "Cantonment Board", lat: 26.852, lon: 80.943 },
        { hotspot_id: "H8", name: "Aminabad Market", lat: 26.858, lon: 80.942 },
      ],
      distance_km: 18.6,
    },
    {
      vehicle_id: "DEMO-V2",
      stops: [
        { hotspot_id: "H4", name: "Kanpur Road", lat: 26.84, lon: 80.938 },
        { hotspot_id: "H5", name: "Hazratganj Border", lat: 26.855, lon: 80.948 },
        { hotspot_id: "H6", name: "Alambagh Crossing", lat: 26.835, lon: 80.93 },
        { hotspot_id: "H7", name: "Charbagh Area", lat: 26.85, lon: 80.928 },
      ],
      distance_km: 22.6,
    },
  ],
  total_fuel_liters: 5.4,
  estimated_cost_inr: 1180,
  solver_status: "DEMO - NOT OPTIMIZED",
  total_distance_km: 41.2,
  estimated_time_hours: 2.1,
  vehicles_used: 2,
};
