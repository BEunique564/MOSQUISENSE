from backend import database


def test_seeded_demo_rows_are_never_labelled_as_external_sources(tmp_path, monkeypatch):
    monkeypatch.setattr(database, "DB_PATH", tmp_path / "mosquisense_test.db")
    database.init_db()
    conn = database.get_connection()
    ward = conn.execute("SELECT id FROM wards WHERE ward_code = 'SC-001'").fetchone()
    ward_id = ward["id"]
    conn.close()

    database.seed_historical_weather(ward_id, days=2)
    database.seed_historical_satellite(ward_id, days=2)

    conn = database.get_connection()
    weather_sources = {
        row["source"] for row in conn.execute(
            "SELECT DISTINCT source FROM weather_history WHERE ward_id = ?", (ward_id,)
        ).fetchall()
    }
    satellite_rows = conn.execute(
        "SELECT DISTINCT source, dataset FROM satellite_data WHERE ward_id = ?", (ward_id,)
    ).fetchall()
    conn.close()

    assert weather_sources == {"synthetic_demo"}
    assert {(row["source"], row["dataset"]) for row in satellite_rows} == {
        ("synthetic_demo", "SYNTHETIC_DEMO")
    }
