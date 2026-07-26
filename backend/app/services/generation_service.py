"""
Multimodal generation service using OpenAI TTS and DALL-E 3.
"""
import base64
import json
import uuid
from typing import Optional

from openai import AsyncOpenAI
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.script import Script
from app.schemas.ai import GenerationJob

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

# Demo-mode placeholder content used when db access is skipped.
_DEMO_SCRIPT_EXCERPT = (
    "INT. BOX, CONCERT HALL — Kiev. "
    "THE PROTAGONIST watches the stage as armed men pour in through the doors. "
    "Chaos erupts. He moves against the crowd."
)


async def _get_script_content(
    script_id: str,
    db: Optional[AsyncSession],
) -> str:
    """Fetch script content from the database, or return demo text in DEMO_MODE."""
    if settings.DEMO_MODE or db is None:
        return _DEMO_SCRIPT_EXCERPT
    result = await db.execute(select(Script).where(Script.id == script_id))
    script = result.scalar_one_or_none()
    return script.content if script else ""


async def generate_audio_preview(
    project_id: str,
    script_id: str,
    voice_mapping: dict,
    db: Optional[AsyncSession] = None,
) -> GenerationJob:
    """
    Generates TTS audio for the script using OpenAI TTS-HD.

    DEMO_MODE: skips db lookup and uses built-in demo text.
    Production: fetches real script content from the database, then generates
    per-character audio and stitches segments together.
    """
    if settings.DEMO_MODE:
        content = _DEMO_SCRIPT_EXCERPT
    else:
        content = await _get_script_content(script_id, db)

    voice = voice_mapping.get("Narrator", "alloy")
    # Truncate for demo (TTS limit is 4096 chars)
    preview_text = content[:2000]

    response = await client.audio.speech.create(
        model=settings.OPENAI_TTS_MODEL,
        voice=voice,
        input=preview_text,
        response_format="mp3",
    )

    # In production: upload to S3/GCS. For demo: return base64 data URL.
    audio_b64 = base64.b64encode(response.content).decode()
    audio_url = f"data:audio/mp3;base64,{audio_b64}"

    return GenerationJob(
        id=str(uuid.uuid4()),
        script_id=script_id,
        project_id=project_id,
        generation_type="audio_preview",
        status="complete",
        audio_url=audio_url,
    )


async def generate_storyboard(
    project_id: str,
    script_id: str,
    style: str,
    db: Optional[AsyncSession] = None,
) -> GenerationJob:
    """
    GPT-4o extracts scene descriptions, then DALL-E 3 generates one image per scene.
    Returns up to 4 frames for demo (DALL-E 3 is expensive).

    DEMO_MODE: skips db lookup.
    """
    if settings.DEMO_MODE:
        content = _DEMO_SCRIPT_EXCERPT
    else:
        content = await _get_script_content(script_id, db)

    # Step 1: Extract scene descriptions
    scene_response = await client.chat.completions.create(
        model=settings.OPENAI_CHAT_MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "Extract the top 4 most visually interesting scenes from this script. "
                    "Return JSON: {\"scenes\": [{\"number\": 1, \"description\": \"...\"}]}"
                ),
            },
            {"role": "user", "content": content[:3000]},
        ],
        response_format={"type": "json_object"},
        temperature=0.5,
    )
    scenes = json.loads(scene_response.choices[0].message.content).get("scenes", [])

    # Step 2: Generate images
    image_urls = []
    for scene in scenes[:4]:
        prompt = f"{style}. {scene['description']}"
        img_response = await client.images.generate(
            model=settings.OPENAI_IMAGE_MODEL,
            prompt=prompt,
            size="1024x576",
            quality="standard",
            n=1,
        )
        image_urls.append(img_response.data[0].url)

    return GenerationJob(
        id=str(uuid.uuid4()),
        script_id=script_id,
        project_id=project_id,
        generation_type="storyboard",
        status="complete",
        image_urls=image_urls,
    )


async def generate_thumbnail(
    project_id: str,
    script_id: str,
    style: Optional[str],
    db: Optional[AsyncSession] = None,
) -> GenerationJob:
    """
    GPT-4o writes a thumbnail prompt from the script, DALL-E 3 generates 4 options.

    DEMO_MODE: skips db lookup.
    """
    if settings.DEMO_MODE:
        content = _DEMO_SCRIPT_EXCERPT
    else:
        content = await _get_script_content(script_id, db)

    prompt_response = await client.chat.completions.create(
        model=settings.OPENAI_CHAT_MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "Write 4 different DALL-E image prompts for an audio drama episode thumbnail. "
                    "Return JSON: {\"prompts\": [\"...\", \"...\", \"...\", \"...\"]}"
                ),
            },
            {"role": "user", "content": f"Script excerpt:\n{content[:1500]}"},
        ],
        response_format={"type": "json_object"},
        temperature=0.8,
    )
    prompts = json.loads(prompt_response.choices[0].message.content).get("prompts", [])

    image_urls = []
    style_prefix = f"{style}. " if style else ""
    for prompt in prompts[:4]:
        img_response = await client.images.generate(
            model=settings.OPENAI_IMAGE_MODEL,
            prompt=f"{style_prefix}{prompt}",
            size="1024x1024",
            quality="standard",
            n=1,
        )
        image_urls.append(img_response.data[0].url)

    return GenerationJob(
        id=str(uuid.uuid4()),
        script_id=script_id,
        project_id=project_id,
        generation_type="thumbnail",
        status="complete",
        image_urls=image_urls,
        thumbnail_url=image_urls[0] if image_urls else None,
    )
