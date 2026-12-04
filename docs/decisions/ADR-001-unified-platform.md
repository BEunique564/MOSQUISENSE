# ADR-001: Unified MosquAI-Sense Platform Architecture

- Status: Proposed target architecture; implementation is staged.
- Date: 2026-12-03
- Pilot: Sadar Cantt, Lucknow (user-selected operational pilot area; access and permissions remain prerequisites).
- Operating stakeholders: research/scientific team, municipal surveillance officers, and field entomology teams.

## Context

The uploaded repository contains two backend paths: a SQLite standalone FastAPI server with broader demo endpoints and a PostgreSQL-oriented modular FastAPI application with a smaller API surface. Their data models and route coverage are not yet aligned. The research proposal calls for a 36-month prospective programme combining fortnightly entomology surveys, IoT environmental sensing, drone/satellite observations, meteorological data and authorised anonymised epidemiological data.

## Decision

Adopt one modular FastAPI application as the long-term source of truth. Keep SQLite only as an explicitly labelled local-development/demo adapter; it must not silently seed records that impersonate OpenWeatherMap or MOSDAC observations. PostgreSQL with PostGIS is the target operational datastore. Use a single versioned API contract consumed by the Next.js dashboard and role-specific views.

### Logical components

1. Ingestion adapters: weather, entomology, IoT, satellite/drone, authorised epidemiology, citizen reports.
2. Data-quality/provenance service: source, acquisition timestamp, spatial footprint, units, QA flags, missingness, licence/consent, version.
3. Geospatial and time-series store: PostgreSQL/PostGIS; time-series partitioning can be introduced when volume justifies it.
4. Object storage: immutable raw imagery and sensor payloads with checksums and access controls.
5. ML pipelines: computer vision, habitat/geospatial analysis, vector-density estimation, and three disease-specific forecasting branches.
6. Model registry and experiment tracking: MLflow plus versioned datasets, code, feature definitions and evaluation reports.
7. Decision-support API: calibrated risk, uncertainty, provenance, data freshness, explanation and alert status.
8. User interfaces: researcher workspace, municipal operations dashboard, field entomology capture/verification workflow.
9. Operations: role-based access, audit logs, monitoring, backups, incident response and reproducible deployments.

## Core data rules

- Every observation must carry source provenance and an explicit quality status.
- Synthetic/demo records must use `synthetic_demo` source labels and never be mixed into research training/evaluation unless explicitly included in a documented simulation experiment.
- Keep raw observations immutable; corrections create versioned records.
- All timestamps stored in UTC; user-facing display uses Asia/Kolkata.
- Spatial geometry uses a documented CRS and validated ward/sentinel-site boundaries.
- Epidemiological inputs are aggregated/de-identified and only ingested under approved agreements and ethics/governance permissions.
- No model output is an autonomous diagnosis or public-health instruction; alerts remain human-reviewed decision support.

## Security boundaries

- Separate researcher, municipal officer, field entomologist, administrator and read-only auditor roles.
- Enforce least privilege at API and data layers; log access to sensitive records.
- Restrict CORS to explicitly configured origins.
- Store credentials in deployment secrets, never in source control.
- Validate file type, size, content and geospatial bounds before processing uploads.
- Encrypt data in transit and at rest; define retention and deletion policies.

## Consequences

- The standalone SQLite app is retained temporarily for local demos but is not a production deployment target.
- Frontend integration must target the modular API contract, not duplicate route implementations.
- Migration and parity tests are required before retiring standalone endpoints.
- Field operations cannot begin until Sadar Cantt site permissions, data-sharing arrangements, institutional ethics review where applicable, and stakeholder SOPs are in place.
