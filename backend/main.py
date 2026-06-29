"""
EnergyMap FastAPI backend
─────────────────────────
Entry point: `uvicorn main:app --reload`

Architecture notes
──────────────────
- Config is read once via `get_settings()` (lru_cache) and injected
  where needed, making it easy to swap values in tests.
- Each feature domain gets its own router module under `routers/`.
- Business logic lives in `services/`, keeping routers thin.
- Pydantic v2 models in `models/schemas.py` are the single source of
  truth for request/response shapes, shared by both the router and
  service layers.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import get_settings
from routers import analysis_router

settings = get_settings()

app = FastAPI(
    title="EnergyMap API",
    description="Renewable energy site analysis backend.",
    version="0.1.0",
    docs_url="/docs" if settings.is_development else None,
    redoc_url="/redoc" if settings.is_development else None,
)

# ── Middleware ────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────

app.include_router(analysis_router)

# ── Health check ──────────────────────────────────────────────────────────────

@app.get("/health", tags=["meta"], include_in_schema=False)
def health() -> dict[str, str]:
    return {"status": "ok", "env": settings.app_env}


# ── Dev entrypoint ────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=settings.app_host,
        port=settings.app_port,
        reload=settings.is_development,
    )
