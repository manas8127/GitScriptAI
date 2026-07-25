from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.ai import StoryGraph
from app.services.story_graph_service import build_story_graph

router = APIRouter()


@router.get("", response_model=StoryGraph)
async def get_story_graph(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Returns the full story graph (characters, events, locations, relationships)
    for a project. Built from Character table + AI-extracted events from script corpus.
    """
    graph = await build_story_graph(project_id=project_id, db=db)
    return graph


@router.post("/rebuild")
async def rebuild_story_graph(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Trigger re-extraction of all characters, events, and locations from all episode scripts."""
    from app.services.story_graph_service import extract_and_store_graph
    await extract_and_store_graph(project_id=project_id, db=db)
    return {"status": "rebuilding"}
