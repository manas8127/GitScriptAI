from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.script import Script
from app.schemas.ai import AIReviewResult
from app.services.ai_intelligence import run_ai_review

router = APIRouter()


@router.post("/run", response_model=AIReviewResult)
async def trigger_ai_review(
    project_id: str,
    script_id: str,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Trigger a full AI review for a script. Uses RAG over all project episodes.
    Returns immediately with a job ID; use GET /status to poll (for demo, runs inline).
    """
    result = await db.execute(select(Script).where(Script.id == script_id))
    script = result.scalar_one_or_none()
    if not script:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Script not found")

    review = await run_ai_review(
        project_id=project_id,
        script_id=script_id,
        script_content=script.content,
        db=db,
    )
    return review


@router.get("/{review_id}", response_model=AIReviewResult)
async def get_review_result(
    project_id: str,
    review_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Fetch a previously run AI review result."""
    # In demo: results stored as JSON on the script or in a cache
    raise NotImplementedError("Fetch from review cache")
