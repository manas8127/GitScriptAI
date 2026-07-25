from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.script import Script, Branch
from app.schemas.project import ScriptCreate, ScriptUpdate, ScriptRead
from app.services.version_control import compute_diff, make_commit_hash

router = APIRouter()


@router.get("", response_model=List[ScriptRead])
async def list_scripts(
    project_id: str,
    branch_id: str | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(Script).where(Script.project_id == project_id)
    if branch_id:
        query = query.where(Script.branch_id == branch_id)
    result = await db.execute(query)
    return list(result.scalars().all())


@router.post("", response_model=ScriptRead, status_code=status.HTTP_201_CREATED)
async def create_script(
    project_id: str,
    payload: ScriptCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    script = Script(
        project_id=project_id,
        branch_id=payload.branch_id,
        title=payload.title,
        episode_number=payload.episode_number,
        content=payload.content,
        word_count=len(payload.content.split()),
        commit_hash=make_commit_hash(payload.content),
    )
    db.add(script)
    await db.commit()
    await db.refresh(script)
    return script


@router.get("/{script_id}", response_model=ScriptRead)
async def get_script(
    project_id: str,
    script_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Script).where(Script.id == script_id, Script.project_id == project_id)
    )
    script = result.scalar_one_or_none()
    if not script:
        raise HTTPException(status_code=404, detail="Script not found")
    return script


@router.patch("/{script_id}", response_model=ScriptRead)
async def update_script(
    project_id: str,
    script_id: str,
    payload: ScriptUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Script).where(Script.id == script_id, Script.project_id == project_id)
    )
    script = result.scalar_one_or_none()
    if not script:
        raise HTTPException(status_code=404, detail="Script not found")

    if payload.content is not None:
        script.content = payload.content
        script.word_count = len(payload.content.split())
    if payload.title is not None:
        script.title = payload.title
    if payload.status is not None:
        script.status = payload.status

    await db.commit()
    await db.refresh(script)
    return script
