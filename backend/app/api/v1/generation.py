from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.ai import GenerationRequest, GenerationJob
from app.services.generation_service import (
    generate_audio_preview,
    generate_storyboard,
    generate_thumbnail,
)

router = APIRouter()


@router.post("/audio", response_model=GenerationJob)
async def create_audio_preview(
    project_id: str,
    payload: GenerationRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Generate TTS audio preview with per-character voice mapping via OpenAI TTS."""
    job = await generate_audio_preview(
        project_id=project_id,
        script_id=payload.script_id,
        voice_mapping=payload.voice_mapping or {},
        db=db,
    )
    return job


@router.post("/storyboard", response_model=GenerationJob)
async def create_storyboard(
    project_id: str,
    payload: GenerationRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Extract scenes from script and generate DALL-E 3 images for each scene."""
    job = await generate_storyboard(
        project_id=project_id,
        script_id=payload.script_id,
        style=payload.style or "cinematic illustration, dramatic lighting",
        db=db,
    )
    return job


@router.post("/thumbnail", response_model=GenerationJob)
async def create_thumbnail(
    project_id: str,
    payload: GenerationRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Generate 4 thumbnail options via DALL-E 3 optimized for Pocket FM episode art."""
    job = await generate_thumbnail(
        project_id=project_id,
        script_id=payload.script_id,
        style=payload.style,
        db=db,
    )
    return job


@router.get("/{job_id}", response_model=GenerationJob)
async def get_generation_job(
    project_id: str,
    job_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Poll a generation job status."""
    raise NotImplementedError("Job status polling")
