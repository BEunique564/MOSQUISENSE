from backend.services.feature_engine import build_ward_features
from backend.services.ndwi_processor import analyze_ward_ndwi


def test_feature_engine_orders_descending_weather_oldest_to_newest():
    weather_desc = [
        {"recorded_at": "2026-06-03T00:00:00Z", "temperature": 35, "humidity": 80, "rainfall_mm": 3, "wind_speed": 7},
        {"recorded_at": "2026-06-02T00:00:00Z", "temperature": 30, "humidity": 70, "rainfall_mm": 2, "wind_speed": 5},
        {"recorded_at": "2026-06-01T00:00:00Z", "temperature": 25, "humidity": 60, "rainfall_mm": 1, "wind_speed": 3},
    ]
    features = build_ward_features(weather_desc, [], {})
    assert features["temperature_current"] == 35
    assert features["humidity_current"] == 80
    assert features["rain_7d_mm"] == 6


def test_ndwi_orders_descending_history_and_uses_elapsed_days():
    history_desc = [
        {"recorded_at": "2026-06-10T00:00:00Z", "ndwi_mean": 0.30, "ndwi_stagnant_pct": 0.20},
        {"recorded_at": "2026-06-06T00:00:00Z", "ndwi_mean": 0.30, "ndwi_stagnant_pct": 0.20},
        {"recorded_at": "2026-06-02T00:00:00Z", "ndwi_mean": 0.30, "ndwi_stagnant_pct": 0.20},
    ]
    result = analyze_ward_ndwi(history_desc)
    assert result.persistence_days == 8
    assert result.water_class == "stagnant"
    assert result.breeding_risk == "critical"


def test_ndwi_does_not_treat_observation_count_as_days_without_timestamps():
    history = [
        {"ndwi_mean": 0.30, "ndwi_stagnant_pct": 0.20},
        {"ndwi_mean": 0.30, "ndwi_stagnant_pct": 0.20},
        {"ndwi_mean": 0.30, "ndwi_stagnant_pct": 0.20},
    ]
    result = analyze_ward_ndwi(history)
    assert result.persistence_days == 0
