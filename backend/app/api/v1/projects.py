from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.models.project import Project, ProjectCollaborator
from app.schemas.project import ProjectCreate, ProjectRead

router = APIRouter()


@router.get("", response_model=List[ProjectRead])
async def list_projects(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all projects the current user owns or collaborates on."""
    owned = await db.execute(select(Project).where(Project.owner_id == current_user.id))
    collab_ids_q = await db.execute(
        select(ProjectCollaborator.project_id).where(ProjectCollaborator.user_id == current_user.id)
    )
    collab_ids = [row[0] for row in collab_ids_q.fetchall()]
    collab_projects = await db.execute(select(Project).where(Project.id.in_(collab_ids)))

    projects = list(owned.scalars().all()) + list(collab_projects.scalars().all())
    return projects


@router.post("", response_model=ProjectRead, status_code=status.HTTP_201_CREATED)
async def create_project(
    payload: ProjectCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    project = Project(
        name=payload.name,
        description=payload.description,
        genre=payload.genre,
        owner_id=current_user.id,
    )
    db.add(project)
    await db.flush()

    # Create default main branch
    from app.models.script import Branch
    branch = Branch(
        project_id=project.id,
        name="main",
        created_by_user_id=current_user.id,
        is_default=True,
        is_protected=True,
    )
    db.add(branch)
    await db.commit()
    await db.refresh(project)
    return project


@router.get("/{project_id}", response_model=ProjectRead)
async def get_project(
    project_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project
