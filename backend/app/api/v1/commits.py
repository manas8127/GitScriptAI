from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.script import Commit
from app.schemas.project import CommitCreate, CommitRead
from app.services.version_control import make_commit_hash, compute_diff
from app.services.databricks_service import save_commit_to_delta

router = APIRouter()


@router.get("", response_model=List[CommitRead])
async def list_commits(
    project_id: str,
    branch_id: str | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from app.models.script import Branch, Script
    query = select(Commit)
    if branch_id:
        query = query.where(Commit.branch_id == branch_id)
    result = await db.execute(query.order_by(Commit.created_at.desc()).limit(50))
    return list(result.scalars().all())


@router.post("", response_model=CommitRead, status_code=201)
async def create_commit(
    project_id: str,
    payload: CommitCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from app.models.script import Script, Branch
    # Get script
    script_result = await db.execute(select(Script).where(Script.id == payload.script_id))
    script = script_result.scalar_one_or_none()

    # Find latest commit for parent
    latest = await db.execute(
        select(Commit).where(Commit.branch_id == script.branch_id)
        .order_by(Commit.created_at.desc()).limit(1)
    )
    parent = latest.scalar_one_or_none()

    commit = Commit(
        hash=make_commit_hash(script.content + payload.message),
        branch_id=script.branch_id,
        script_id=script.id,
        message=payload.message,
        author_id=current_user.id,
        parent_hash=parent.hash if parent else None,
    )
    db.add(commit)

    # Update branch head
    branch_result = await db.execute(select(Branch).where(Branch.id == script.branch_id))
    branch = branch_result.scalar_one_or_none()
    if branch:
        branch.head_commit_hash = commit.hash

    script.commit_hash = commit.hash
    await db.commit()
    await db.refresh(commit)

    # Async: persist to Databricks Delta Lake for versioning history
    await save_commit_to_delta(project_id=project_id, commit=commit, content=script.content)

    return commit
