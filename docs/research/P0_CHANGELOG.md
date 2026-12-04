# P0 Stabilization Changelog

Date: 2026-12-03

## Applied in this working copy

1. Feature engineering now sorts weather and satellite observations chronologically before rolling-window calculations, regardless of descending SQL result order.
2. NDWI history is sorted chronologically. Persistence now measures elapsed calendar days across the latest uninterrupted above-threshold observation run; missing timestamps no longer become fake days.
3. Synthetic historical weather and satellite seeding is disabled by default and requires `MOSQUI_ALLOW_SYNTHETIC_SEED=true`.
4. Seeded synthetic rows now use `synthetic_demo` source labels and a `SYNTHETIC_DEMO` dataset label rather than impersonating OpenWeatherMap/MOSDAC.
5. Standalone SQLite server CORS uses an explicit origin allowlist from `CORS_ORIGINS`; wildcard credentialed CORS was removed.
6. Standalone SQLite server refuses `APP_ENV=production` because the code does not yet implement complete authentication/RBAC.
7. Prediction API response labels the current score as `heuristic_demo_not_validated`, states it is not for public-health action, and the model version is renamed `heuristic-demo-not-validated`.
8. Modular app configuration now accepts comma-separated CORS origins and rejects a weak/missing JWT secret at production startup. This secret check is not a substitute for implementing authentication and authorization.
9. Added regression tests for descending time-series inputs and elapsed-day NDWI persistence.

## Verification

Command: `PYTHONPATH=backend:. python -m pytest backend/tests -q`

Result: **5 passed**.

The default `python -m pytest backend/tests -q` invocation does not collect the existing modular-app test because the repository's test import path expects `backend` on `PYTHONPATH`; CI should set this explicitly or package the backend properly.

## Not yet completed (release blockers)

- Authentication, authorization and stakeholder RBAC.
- Canonical modular API parity with the current frontend.
- Actual trained CatBoost/TFT/vision models and inference services.
- Real sensor, drone, satellite and epidemiology ingestion end-to-end.
- Postgres/PostGIS migration and integration tests.
- Secure image upload processing, audit logs, backups, observability and deployment hardening.
- Research dataset, expert annotations, prospective and leave-district-out validation.
