"""MosquiSense AI — FastAPI application entry point."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.environment.lower() == "production" and len(settings.jwt_secret_key) < 32:
        raise RuntimeError("Production requires JWT_SECRET_KEY with at least 32 characters.")
    yield


app = FastAPI(
    title="MosquiSense AI",
    description="Predictive mosquito outbreak platform for Indian smart cities",
    version="0.1.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

_cors_origins = [origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

app.include_router(api_router, prefix="/v1")


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "mosquisense-api",
        "environment": settings.environment,
    }
