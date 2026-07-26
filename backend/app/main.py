from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.api.v1 import (
    auth,
    projects,
    scripts,
    branches,
    commits,
    merge_requests,
    ai_review,
    agents,
    story_graph,
    generation,
    git,
    review,
    graph,
    search,
    localization,
    video,
    agent_sse,
)
from app.websocket.handler import router as ws_router
from app.db.session import init_db
from app.core.config import settings
from fastapi import APIRouter
from app.api.v1.merge_requests import router as _mr_router  # noqa: F401


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await init_db()
        print("✅ Database connected")
    except Exception as e:
        print(f"⚠️  Database unavailable ({e.__class__.__name__}: {e}) — running in DEMO_MODE (no DB required)")
    yield


app = FastAPI(
    title="GitScript AI API",
    version="1.0.0",
    description="Production intelligence platform for screenplay collaboration — TENET demo",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Core API routes — demo-mode, no DB required
# ---------------------------------------------------------------------------
app.include_router(git.router,          prefix="/api/git",          tags=["git"])
app.include_router(review.router,       prefix="/api",              tags=["review"])
app.include_router(graph.router,        prefix="/api",              tags=["graph"])
app.include_router(search.router,       prefix="/api",              tags=["search"])
app.include_router(localization.router, prefix="/api",              tags=["localization"])
app.include_router(video.router,        prefix="/api",              tags=["video"])
app.include_router(agent_sse.router,    prefix="/api",              tags=["agent"])

# ---------------------------------------------------------------------------
# Merge route — inline demo handler at /api/merge
# ---------------------------------------------------------------------------
_merge_router = APIRouter()

@_merge_router.get("/{story_id}/cached")
async def get_merge_cached(story_id: str) -> dict:
    """Return pre-cached AI merge result for demo."""
    return {
        "story_id": story_id,
        "branch_a": "main",
        "branch_b": "scene-47-rewrite",
        "conflict_count": 2,
        "merge_summary": (
            "Resolved 2 dialogue conflicts — retained Neil's characteristic economy of speech. "
            "⚠ Temporal paradox (Kiev denial vs Scene 3/Scene 89 talisman) flagged: "
            "requires director decision on intentional dramatic irony vs continuity error."
        ),
        "merged_content": (
            "INT. BOAT AT SEA - DAY\n\n"
            "The Protagonist watches Neil eat an apple with studied indifference.\n\n"
            "                    THE PROTAGONIST\n          Kiev.\n\n"
            "Neil looks up. A beat — perfectly calibrated.\n\n"
            "                    NEIL\n          Cold this time of year.\n\n"
            "                    THE PROTAGONIST\n          That's not an answer.\n\n"
            "                    NEIL\n          No. It isn't.\n\n"
            "                    THE PROTAGONIST\n"
            "          Don't ask me to explain it.\n"
            "          Don't ask me to believe it.\n"
            "          Just tell me what you need me to do.\n\n"
            "Neil sets down the apple.\n\n"
            "                    NEIL\n"
            "          That is exactly what I need you to do.\n\n"
            "[AI MERGE NOTE: Retained Branch B's tonal economy. "
            "Kiev paradox unresolved — recommend deferring to Scene 89 talisman reveal.]"
        ),
        "cached": True,
    }

app.include_router(_merge_router, prefix="/api/merge", tags=["merge"])

# ---------------------------------------------------------------------------
# Legacy scaffold routes — require DB, stub out gracefully
# ---------------------------------------------------------------------------
app.include_router(auth.router,          prefix="/api/v1/auth",                                  tags=["auth"])
app.include_router(projects.router,      prefix="/api/v1/projects",                              tags=["projects"])
app.include_router(scripts.router,       prefix="/api/v1/projects/{project_id}/scripts",         tags=["scripts"])
app.include_router(branches.router,      prefix="/api/v1/projects/{project_id}/branches",        tags=["branches"])
app.include_router(commits.router,       prefix="/api/v1/projects/{project_id}/commits",         tags=["commits"])
app.include_router(merge_requests.router,prefix="/api/v1/projects/{project_id}/merge-requests",  tags=["merge-requests"])
app.include_router(ai_review.router,     prefix="/api/v1/projects/{project_id}/ai-review",       tags=["ai-review"])
app.include_router(agents.router,        prefix="/api/v1/projects/{project_id}/agents",          tags=["agents"])
app.include_router(story_graph.router,   prefix="/api/v1/projects/{project_id}/story-graph",     tags=["story-graph"])
app.include_router(generation.router,    prefix="/api/v1/projects/{project_id}/generation",      tags=["generation"])

# WebSocket
app.include_router(ws_router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "gitscript-ai", "demo_mode": True, "version": "1.0.0"}

