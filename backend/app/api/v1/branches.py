from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.script import Branch
from app.schemas.project import BranchCreate, BranchRead

router = APIRouter()


@router.get("", response_model=List[BranchRead])
async def list_branches(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Branch).where(Branch.project_id == project_id))
    return list(result.scalars().all())


@router.post("", response_model=BranchRead, status_code=status.HTTP_201_CREATED)
async def create_branch(
    project_id: str,
    payload: BranchCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    branch = Branch(
        project_id=project_id,
        name=payload.name,
        description=payload.description,
        base_branch_id=payload.base_branch_id,
        created_by_user_id=current_user.id,
    )
    db.add(branch)
    await db.commit()
    await db.refresh(branch)
    return branch


@router.delete("/{branch_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_branch(
    project_id: str,
    branch_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Branch).where(Branch.id == branch_id, Branch.project_id == project_id)
    )
    branch = result.scalar_one_or_none()
    if not branch:
        raise HTTPException(status_code=404, detail="Branch not found")
    if branch.is_protected:
        raise HTTPException(status_code=403, detail="Cannot delete a protected branch")
    await db.delete(branch)
    await db.commit()
