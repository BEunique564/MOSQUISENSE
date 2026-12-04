# MosquAI-Sense: P0 Stabilization & Research-Grade Backlog

**Baseline:** Uploaded repository `mosqui_sense.ai-main` and 18-page MosquAI-Sense technical pre-proposal (Reference 642025004613).
**Operating users:** Research/scientific team, municipal surveillance officers, field entomology teams.
**Initial pilot geography:** Sadar Cantt, Lucknow, subject to site access, institutional approvals, data agreements and relevant permissions.
**Project horizon:** 36 months as stated in the proposal.

## 1. Executive goal

Stabilize the prototype and establish a traceable, reproducible research platform capable of collecting and curating multimodal vector/environmental observations, developing disease-specific models, and prospectively evaluating early-warning performance. The platform must distinguish observations, synthetic demo data, model estimates and human-verified field findings.

## 2. P0 stabilization scope

| ID | Priority | Work item | Acceptance criteria | Owner role |
|---|---|---|---|---|
| P0-01 | Critical | Unify backend source of truth | One documented API contract; frontend smoke tests pass against modular API; no duplicated business logic | Architect + Senior Developer |
| P0-02 | Critical | Correct temporal ordering | Weather and satellite histories normalized oldest-to-newest before rolling features; regression tests cover DESC query input | Senior Developer + QA |
| P0-03 | Critical | Fix NDWI persistence semantics | Persistence calculated from actual timestamp span, not observation count; missing timestamps do not become days; cadence documented | GIS/ML + QA |
| P0-04 | Critical | Synthetic data provenance | Demo seeding disabled by default; explicit opt-in; synthetic rows labelled `synthetic_demo`; no provider impersonation | Data Engineer |
| P0-05 | Critical | Prediction honesty | Heuristic output labelled non-validated; no production outbreak probability claim until trained/calibrated; remove fake TFT/CatBoost naming | ML Lead + Product |
| P0-06 | Critical | Security baseline | Explicit CORS allowlist; production secret validation; auth/RBAC design and enforcement gate before external exposure | Security + Backend |
| P0-07 | High | Data contracts | Pydantic schemas define units, ranges, timestamps, provenance, geometry, quality flags and null handling | Architect + Data Engineer |
| P0-08 | High | Database migration plan | Postgres/PostGIS schema is canonical; SQLite demo adapter mapped and migration tested | Architect + DBA |
| P0-09 | High | Operational observability | Structured logs, request IDs, health/readiness endpoints, error and data freshness metrics | DevOps |
| P0-10 | High | Research governance | Data inventory, ethics/permission checklist, role matrix, audit trail, retention and incident procedures | PI + Security |

## 3. Research workstreams and staged backlog

### WS1 — Governance, field protocol and site onboarding

- Confirm exact Sadar Cantt sentinel-site polygons and ward/colony boundaries with authorized partners.
- Identify sampling units, survey frequency, trap protocols, larval/pupal collection and chain-of-custody fields.
- Confirm institutional ethics review requirements, written site permissions, drone authorizations and epidemiological data-sharing agreements.
- Define escalation SOPs: model alerts are reviewed by designated public-health personnel; no automatic diagnosis or treatment advice.

**Exit gate:** signed/recorded permissions, approved field SOP, data dictionary, named accountable stakeholders.

### WS2 — Multimodal data engineering

- Entomology: fortnightly survey records; species and life-stage expert labels; sample identifiers; geotag and timestamp.
- IoT: calibrated temperature, relative humidity, rainfall and water-depth sensors; device ID, calibration certificate, uptime, QA and battery/connectivity status.
- Drone: permitted flights for drains, water bodies, construction and waterlogging; orthomosaic/metadata; ground verification sample.
- Satellite: acquisition metadata, cloud mask, spatial resolution, bands, NDWI/NDVI/LST and processing version; retain raw scene references.
- Weather: source, forecast/observed distinction, units, station/grid and acquisition timestamp.
- Epidemiology: authorized aggregated/de-identified disease counts; reporting period, geography, suppression and completeness flags.
- Data engineering: common spatial grid and weekly time index; provenance, quality flags, missingness, versioning and data dictionary.

**Exit gate:** versioned geolocated dataset v1, reproducible ingestion, quality report, leakage-safe split manifest.

### WS3 — Computer vision and habitat mapping

- Build expert-reviewed annotation handbook for Aedes/Anopheles and life stages; include ambiguous/uncertain labels.
- Establish train/validation/test partitions separated by site and time; prevent same trap/image burst/location leakage.
- Train and benchmark species/life-stage classifiers/detectors; report class-wise precision, recall, macro-F1 and confidence intervals.
- Build breeding-habitat detection/segmentation using field/drone imagery; report mAP@0.5 and field-verified precision.
- Evaluate device, lighting, season, image quality and locality subgroup performance.

**Proposal targets:** vector macro-F1 ≥0.85; habitat mAP@0.5 ≥0.80 (aspirational, must be verified against pilot data).

### WS4 — Geospatial, environmental and vector-density modelling

- Validate satellite preprocessing, cloud/shadow masks, georegistration and spatial resolution.
- Ground-truth detected habitat points/polygons through field teams.
- Develop ward/sentinel-site vector density estimation from entomological counts and sampling effort.
- Quantify observation bias, sampling effort and missingness; do not treat absence of a report as absence of mosquitoes.

### WS5 — Disease-specific spatiotemporal forecasting

- Build transparent baselines first: seasonal-naïve, climate-only, case-only, entomology-only, gradient boosting and SARIMA/time-series benchmarks.
- Create independent dengue, chikungunya and malaria target definitions aligned to Aedes/Anopheles ecology and available surveillance labels.
- Add multimodal fusion only after individual data streams pass quality checks.
- Compare CatBoost/gradient boosting, temporal models and graph-based models; do not assume TFT/ST-GNN is best without evidence.
- Evaluate rolling-origin temporal backtesting and leave-district-out validation; lock a prospective test period before model selection.
- Calibrate probabilities and uncertainty; report AUROC, AUPRC, Brier score, calibration curves, confidence intervals, sensitivity and false-alert rate.

**Proposal targets:** disease-risk AUROC ≥0.80; median lead time ≥2 weeks where data support it; held-out district relative degradation ≤10% (aspirational, subject to sample size and prevalence).

### WS6 — Explainable GIS decision-support product

- Researcher view: dataset lineage, annotation review, model registry, experiment comparison and validation reports.
- Municipal view: ward/sentinel risk maps, data freshness, alert queue, field verification status and intervention history.
- Field view: offline-capable survey capture, trap/sample ID, GPS, images, larval counts, habitat inspection and verification outcome.
- Alerts include disease, geography, forecast horizon, model version, uncertainty, evidence freshness, top drivers and human-review state.
- No alert is issued if required data-quality or calibration thresholds are not met.

### WS7 — MLOps, deployment and reliability

- Version code, raw/curated datasets, labels, features, model artifacts and evaluation reports.
- Reproducible Docker builds, CI tests, dependency pinning, migration checks and staged deployments.
- Monitor API uptime, ingestion freshness, missingness, model drift, calibration drift, alert volume and operator feedback.
- Backups, restore drills, incident runbooks, access reviews and change approvals.

**Proposal target:** ≥95% uptime during prospective pilot.

## 4. Stakeholder operating model

| Stakeholder | Responsibilities | Cannot do alone |
|---|---|---|
| Research/scientific team | Protocols, labels, model design, validation, uncertainty, scientific reporting | Approve municipal interventions or access restricted data without authorization |
| Municipal surveillance officers | Operational priorities, alert review, field tasking, intervention records, SOP feedback | Treat unvalidated scores as official outbreak forecasts |
| Field entomology teams | Fortnightly surveys, trap/larvae identification, ground-truth habitat, quality assurance | Change model thresholds or epidemiological definitions without governance |

The Principal Investigator/institution and participating authorities remain accountable for ethics, permissions, agreements and public-health decisions.

## 5. Unified target architecture

- Frontend: Next.js role-specific workspaces.
- API: one modular FastAPI service and versioned OpenAPI contract.
- Operational datastore: PostgreSQL + PostGIS.
- Raw data: controlled object storage with immutable references and checksums.
- Processing: asynchronous workers for image/raster ingestion and model jobs; queues introduced only where operational load requires them.
- ML: isolated training/inference packages, MLflow registry, reproducible feature/data versions.
- Observability: structured logs, metrics, traces, freshness and drift monitors.
- Security: OIDC-compatible identity, RBAC, audit logs, secret management, encryption, backup/restore.

SQLite remains local demo/test-only and must not be a second production source of truth.

## 6. Research acceptance gates

1. Data readiness: provenance complete, field protocol followed, missingness and bias quantified.
2. Model readiness: leakage-safe independent test, baseline comparison, confidence intervals and calibration.
3. Alert readiness: thresholds jointly agreed with programme partners; uncertainty and data freshness visible.
4. Pilot readiness: permissions, SOPs, security review, uptime monitoring, incident response and human review in place.
5. Scale readiness: independent district validation and predefined performance/governance/operational acceptability criteria met.

## 7. Immediate release blockers

- Authentication/RBAC is not fully implemented in the uploaded code.
- The modular prediction endpoint returns HTTP 501.
- The standalone model is heuristic, not trained CatBoost/TFT inference.
- No actual mosquito detection model or labelled dataset is included.
- No real sensor ingestion pipeline is included.
- Satellite download/processing is not a complete end-to-end ingestion pipeline.
- No verified Sadar Cantt field dataset or public-health case linkage is included.
- No prospective or leave-district-out validation evidence is included.

## 8. Next 2-week engineering sprint (proposed)

| Sprint item | Deliverable | Definition of done |
|---|---|---|
| API inventory and parity | Endpoint matrix + canonical OpenAPI | All frontend-used endpoints mapped; unsupported endpoints explicitly disabled |
| Backend consolidation | One canonical modular service plan and adapter boundary | No duplicated route/business logic in new development |
| Temporal regression | Tests for DESC inputs and real elapsed-day persistence | Regression tests pass |
| Data provenance | Source/quality schema and synthetic mode guard | Synthetic rows visibly and programmatically distinguishable |
| Security baseline | CORS, secrets, auth/RBAC implementation plan | No wildcard credentialed CORS; production startup fails on weak secret |
| Research data dictionary | CSV/JSON schemas and annotation protocol draft | PI, municipal and entomology review ready |
| CI and test baseline | Automated unit/API/schema checks | Build/test results captured in CI |

This is a proposed engineering sprint, not a commitment to a calendar deadline; staffing and partner availability must be confirmed.

## 9. Proposed role-based access matrix (to implement)

| Capability | Researcher | Municipal officer | Field entomologist | Platform administrator |
|---|---:|---:|---:|---:|
| View aggregate ward/sentinel dashboards | Yes | Yes | Scoped | Yes |
| View identifiable field-worker account data | No by default | Scoped | No | Controlled support only |
| Create/modify survey observations | Review/annotate | No | Yes, assigned sites | No routine editing |
| Review/approve expert species labels | Yes, authorized experts | No | Yes, qualified reviewer | No |
| Train/register models | Yes, authorized ML roles | No | No | Controlled deployment approval |
| Review operational alerts | Research review | Yes | Field verification | No operational decision |
| Assign field verification tasks | No | Yes | Receive/complete | No |
| Manage users and permissions | No | No | No | Yes, audited |
| Access restricted epidemiology data | Approved, least privilege | Aggregated view only unless separately authorized | No | No routine access |

This is a proposed least-privilege model. Final permissions must be approved by participating institutions and authorities.
