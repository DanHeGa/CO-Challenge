"""
Atlas Deployments — FastAPI Application
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import get_settings
from routers import github, projects, executions, hackathons

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    import os
    os.makedirs(settings.workspace_dir, exist_ok=True)
    logger.info("Atlas Deployments started. Workspace: %s", settings.workspace_dir)
    yield
    logger.info("Atlas Deployments shutting down.")


app = FastAPI(
    title="Atlas Deployments",
    description=(
        "AI-powered agent that upgrades hackathon projects "
        "to production-ready, scalable codebases."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(github.router)
app.include_router(projects.router)
app.include_router(executions.router)
app.include_router(hackathons.router)


# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/health", tags=["Meta"])
async def health():
    return {"status": "ok", "service": "atlas-deployments"}


@app.get("/", tags=["Meta"])
async def root():
    return {
        "service": "Atlas Deployments",
        "docs": "/docs",
        "health": "/health",
    }
