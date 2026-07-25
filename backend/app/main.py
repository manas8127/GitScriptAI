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
)
from app.websocket.handler import router as ws_router
from app.db.session import init_db
from app.core.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="GitScript AI API",
    version="0.1.0",
    description="Git-native collaboration platform for audio drama writers",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# REST routes
app.include_router(auth.router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(projects.router, prefix="/api/v1/projects", tags=["projects"])
app.include_router(scripts.router, prefix="/api/v1/projects/{project_id}/scripts", tags=["scripts"])
app.include_router(branches.router, prefix="/api/v1/projects/{project_id}/branches", tags=["branches"])
app.include_router(commits.router, prefix="/api/v1/projects/{project_id}/commits", tags=["commits"])
app.include_router(merge_requests.router, prefix="/api/v1/projects/{project_id}/merge-requests", tags=["merge-requests"])
app.include_router(ai_review.router, prefix="/api/v1/projects/{project_id}/ai-review", tags=["ai-review"])
app.include_router(agents.router, prefix="/api/v1/projects/{project_id}/agents", tags=["agents"])
app.include_router(story_graph.router, prefix="/api/v1/projects/{project_id}/story-graph", tags=["story-graph"])
app.include_router(generation.router, prefix="/api/v1/projects/{project_id}/generation", tags=["generation"])

# WebSocket
app.include_router(ws_router)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "gitscript-ai"}
