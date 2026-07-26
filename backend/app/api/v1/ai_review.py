"""
ai_review.py — Legacy scaffold router kept for import compatibility.
Active review endpoints live in review.py (/api/review/...).
"""
from fastapi import APIRouter, HTTPException

from app.schemas.ai import AIReviewResult

router = APIRouter()


@router.post("/run", response_model=AIReviewResult)
async def trigger_ai_review(
    project_id: str,
    script_id: str,
):
    """
    Trigger a full AI review for a script.
    Active implementation lives in review.py — this stub preserves the route
    for import compatibility only.
    """
    raise HTTPException(status_code=501, detail="Use /api/review/analyze instead")


@router.get("/{review_id}", response_model=AIReviewResult)
async def get_review_result(
    project_id: str,
    review_id: str,
):
    """Fetch a previously run AI review result."""
    raise HTTPException(status_code=501, detail="Use /api/review/{review_id} instead")
