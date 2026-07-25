from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.merge_request import MergeRequest, MRComment
from app.schemas.project import MergeRequestCreate, MergeRequestRead

router = APIRouter()


@router.get("", response_model=List[MergeRequestRead])
async def list_merge_requests(
    project_id: str,
    status: str | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(MergeRequest).where(MergeRequest.project_id == project_id)
    if status:
        query = query.where(MergeRequest.status == status)
    result = await db.execute(query.order_by(MergeRequest.created_at.desc()))
    return list(result.scalars().all())


@router.post("", response_model=MergeRequestRead, status_code=201)
async def create_merge_request(
    project_id: str,
    payload: MergeRequestCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    mr = MergeRequest(
        project_id=project_id,
        title=payload.title,
        description=payload.description,
        source_branch_id=payload.source_branch_id,
        target_branch_id=payload.target_branch_id,
        author_id=current_user.id,
    )
    db.add(mr)
    await db.commit()
    await db.refresh(mr)
    return mr


@router.get("/{mr_id}", response_model=MergeRequestRead)
async def get_merge_request(
    project_id: str,
    mr_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(MergeRequest).where(MergeRequest.id == mr_id, MergeRequest.project_id == project_id)
    )
    mr = result.scalar_one_or_none()
    if not mr:
        raise HTTPException(status_code=404, detail="Merge request not found")
    return mr


@router.post("/{mr_id}/merge", response_model=MergeRequestRead)
async def merge(
    project_id: str,
    mr_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from app.services.version_control import merge_branches
    result = await db.execute(
        select(MergeRequest).where(MergeRequest.id == mr_id)
    )
    mr = result.scalar_one_or_none()
    if not mr or mr.status != "open":
        raise HTTPException(status_code=400, detail="MR not open or not found")

    await merge_branches(db, mr.source_branch_id, mr.target_branch_id, current_user.id)
    from datetime import datetime
    mr.status = "merged"
    mr.merged_at = datetime.utcnow()
    await db.commit()
    await db.refresh(mr)
    return mr
