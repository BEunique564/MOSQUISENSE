# Vercel Deployment - UI Preview

**Live preview:** <https://mosqui-sense-chi.vercel.app>

This repository contains a Next.js 14 frontend in `frontend/`. Vercel can host that
frontend today as a **research UI preview**. The FastAPI backend is a separate
service and is not deployed by this configuration.

> **Research integrity:** the Vercel preview is not a production public-health
> system. When `NEXT_PUBLIC_API_URL` is unset, the dashboard renders clearly
> labelled synthetic demo data. Do not present demo values as predictions,
> observations or field measurements.

## Project settings

| Setting | Value |
|---|---|
| Framework preset | Next.js |
| Root directory | `frontend` |
| Build command | `npm run build` |
| Output directory | `.next` (default) |
| Install command | `npm ci` (default) |
| Node.js version | 22.x |
| Environment variable | `NEXT_PUBLIC_API_URL` (optional) |

## First deployment (CLI)

```bash
cd frontend
npx vercel link --yes --project mosqui-sense
npx vercel deploy --prod --yes
```

The CLI prints the production URL. Add it to the README and share it as a UI
preview, not as a validated forecasting service.

## Git-connected deployment

1. Import `BEunique564/mosqui_sense.ai` in Vercel.
2. Set **Root Directory** to `frontend`.
3. Keep the default Next.js build settings.
4. Deploy. Every push to `main` then creates a new preview/production build.

## Switching to a live API

Deploy the backend separately (for example Render, Railway, Fly.io or a managed
container platform) and set:

```text
NEXT_PUBLIC_API_URL=https://your-api.example.org
```

The backend must allow the Vercel origin in `CORS_ORIGINS`. The standalone
SQLite server refuses `APP_ENV=production` until authentication/RBAC is
implemented, so use it only for local demos or a non-production research
environment. The modular FastAPI application requires PostgreSQL/PostGIS,
Redis and a strong `JWT_SECRET_KEY` for production startup.

## Verification checklist

- [ ] `cd frontend && npm ci && npm run build`
- [ ] Vercel deployment is READY
- [ ] Demo banner is visible when the API is not configured
- [ ] Research integrity notice is visible
- [ ] No real satellite, weather or field data is claimed in demo mode
- [ ] `NEXT_PUBLIC_API_URL` is only set after the API is deployed and CORS is configured
