# MosquAI-Sense Execution Status

**As of:** 2026-12-03  
**Pilot:** Sadar Cantt, Lucknow (site boundaries and access permissions to be verified)  
**Users:** research/scientific team; municipal surveillance officers; field entomology teams.

## Current status

- Repository inspected from uploaded ZIP.
- Research baseline taken from the supplied 18-page ANRF AI-SE pre-proposal, Ref. 642025004613.
- P0 temporal-ordering, NDWI persistence, synthetic provenance and CORS/demo-deployment guardrails applied in this working copy.
- Prediction output is explicitly labelled heuristic and not scientifically validated.
- Research-grade target architecture and implementation backlog documented.
- Automated backend tests: 6 passed using `PYTHONPATH=backend:. python -m pytest backend/tests -q`.
- Vercel research UI preview deployed: <https://mosqui-sense-chi.vercel.app>. The API is not connected; the preview uses clearly labelled synthetic demo data and makes no live-data claim.

## Not yet complete

Authentication and role-based authorization; modular API parity; real field/satellite/weather/IoT/epidemiology ingestion; actual trained vision and disease-risk models; Postgres/PostGIS migration; prospective validation; deployment observability and security audit.

## Current release posture

Research prototype / internal development only. Do not use heuristic risk scores for public-health action, diagnosis, spraying decisions or official outbreak communication. Human verification and authorized stakeholder review are mandatory.
