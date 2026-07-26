import asyncio
import base64
import uuid
from pathlib import Path
from typing import Any

import httpx
from fastapi import APIRouter, HTTPException

from app.core.config import settings
from openai import AsyncOpenAI

router = APIRouter(prefix="/video", tags=["video"])

_REPO_ROOT = Path(__file__).parents[4]
_DEMO_VIDEO_PATH = _REPO_ROOT / "frontend" / "public" / "demo-assets" / "scene-preview-tenet.mp4"
_DEMO_AUDIO_VIDEO_PATH = _REPO_ROOT / "frontend" / "public" / "demo-assets" / "scene-preview-tenet-audio.mp4"

DEMO_TTS_LINES = [
    {"speaker": "THE PROTAGONIST", "text": "We live in a twilight world. And there are no friends at dusk.", "audio_url": "/demo-assets/tts/protagonist_line1.mp3", "voice": "onyx", "scene": "Scene 2 — Kiev Opera Box"},
    {"speaker": "FAY", "text": "Your duty transcends national interests. This is about survival. Everyone's.", "audio_url": "/demo-assets/tts/fay_line1.mp3", "voice": "echo", "scene": "Scene 9 — Deck of the Boat"},
    {"speaker": "NEIL", "text": "What's happened, happened. Which is an expression of fate in the mechanics of the world. It's not a philosophy.", "audio_url": "/demo-assets/tts/neil_line1.mp3", "voice": "fable", "scene": "Scene 58 — Tallinn"},
    {"speaker": "BARBARA", "text": "It didn't load the gun. It un-fired it. Inverted entropy.", "audio_url": "/demo-assets/tts/barbara_line1.mp3", "voice": "shimmer", "scene": "Scene 19 — The Physics Lab"},
    {"speaker": "SATOR", "text": "I ordered things from the future once. Now I send things back.", "audio_url": "/demo-assets/tts/sator_line1.mp3", "voice": "alloy", "scene": "Scene 55 — Sator's Yacht"},
    {"speaker": "THE PROTAGONIST", "text": "Ignorance is our ammunition.", "audio_url": "/demo-assets/tts/protagonist_line2.mp3", "voice": "onyx", "scene": "Scene 47 — The Boat"},
    {"speaker": "NEIL", "text": "From my point of view, this is the end of a beautiful friendship.", "audio_url": "/demo-assets/tts/neil_line2.mp3", "voice": "fable", "scene": "Scene 84 — The Algorithm"},
]

# ── Sora-2 via raw HTTP (SDK v1.97.1 does not yet expose client.videos) ──────

async def _sora_create(prompt: str, seconds: str = "8", size: str = "1280x720") -> str:
    """Submit a video generation job. Returns the video ID."""
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.post(
            "https://api.openai.com/v1/videos",
            headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}", "Content-Type": "application/json"},
            json={"model": settings.OPENAI_VIDEO_MODEL, "prompt": prompt, "seconds": seconds, "size": size},
        )
        r.raise_for_status()
        return r.json()["id"]


async def _sora_poll(video_id: str, max_wait: int = 300) -> dict:
    """Poll until completed/failed. Returns the final status dict."""
    async with httpx.AsyncClient(timeout=15) as client:
        for _ in range(max_wait // 5):
            await asyncio.sleep(5)
            r = await client.get(
                f"https://api.openai.com/v1/videos/{video_id}",
                headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
            )
            data = r.json()
            if data.get("status") in ("completed", "failed", "cancelled"):
                return data
    return {"status": "timeout", "id": video_id}


async def _sora_download(video_id: str) -> bytes:
    """Download completed video bytes."""
    async with httpx.AsyncClient(timeout=120) as client:
        r = await client.get(
            f"https://api.openai.com/v1/videos/{video_id}/content",
            headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
        )
        r.raise_for_status()
        return r.content


async def _tts_audio_preview(text: str, voice: str = "onyx") -> str:
    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    response = await client.audio.speech.create(
        model=settings.OPENAI_TTS_MODEL, voice=voice, input=text[:4096], response_format="mp3"
    )
    return f"data:audio/mp3;base64,{base64.b64encode(response.content).decode()}"


@router.post("/generate")
async def generate_video(body: Any = None) -> dict:
    # Always serve cached Sora video if it exists
    audio_path = _DEMO_AUDIO_VIDEO_PATH if _DEMO_AUDIO_VIDEO_PATH.exists() else None
    if _DEMO_VIDEO_PATH.exists():
        return {
            "video_url": "/demo-assets/scene-preview-tenet-audio.mp4" if audio_path else "/demo-assets/scene-preview-tenet.mp4",
            "fallback_url": "/demo-assets/scene-preview-tenet.mp4",
            "source": "sora2_cached",
            "duration": 8,
            "has_audio": bool(audio_path),
            "scene": "INT. BOAT AT SEA — A cinematic spy thriller scene, film noir lighting.",
        }

    # No cached video — generate with Sora-2 in real time
    if not settings.DEMO_MODE and settings.OPENAI_API_KEY:
        try:
            scene_prompt = (
                body.get("scene_text", body.get("prompt", "")) if isinstance(body, dict) else ""
            ) or "A cinematic wide shot of a boat at sea at dusk, dramatic spy thriller atmosphere, film noir lighting, high production value."

            # Keep prompt generic to avoid moderation blocks
            safe_prompt = (
                "A dramatic aerial shot descending onto a boat at sea at dusk. "
                "Two silhouettes visible through a porthole. Deep blue ocean, moody overcast sky, "
                "cinematic film quality, wide angle, high production value."
            )

            video_id = await _sora_create(safe_prompt, seconds="8", size="1280x720")
            result = await _sora_poll(video_id, max_wait=300)

            if result.get("status") == "completed":
                video_bytes = await _sora_download(video_id)
                _DEMO_VIDEO_PATH.write_bytes(video_bytes)
                return {
                    "video_url": "/demo-assets/scene-preview-tenet.mp4",
                    "source": "sora2_realtime",
                    "duration": 8,
                    "has_audio": False,
                    "video_id": video_id,
                }
            else:
                raise RuntimeError(f"Sora generation {result.get('status')}: {result.get('error')}")

        except Exception as exc:
            # Fall through to TTS fallback
            pass

    # TTS audio fallback
    try:
        audio_url = await _tts_audio_preview(DEMO_TTS_LINES[0]["text"], DEMO_TTS_LINES[0]["voice"])
        return {"audio_url": audio_url, "source": "tts_fallback", "has_audio": True, "note": "Video generating — TTS preview available now."}
    except Exception as tts_exc:
        raise HTTPException(status_code=502, detail=f"Video unavailable: {tts_exc}")


@router.get("/generate-status/{video_id}")
async def get_video_status(video_id: str) -> dict:
    """Poll a running Sora-2 job. Frontend can poll this after POST /generate returns a video_id."""
    async with httpx.AsyncClient(timeout=15) as client:
        r = await client.get(
            f"https://api.openai.com/v1/videos/{video_id}",
            headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
        )
        data = r.json()
        result = {"status": data.get("status"), "progress": data.get("progress", 0), "video_id": video_id}
        if data.get("status") == "completed":
            video_bytes = await _sora_download(video_id)
            _DEMO_VIDEO_PATH.write_bytes(video_bytes)
            result["video_url"] = "/demo-assets/scene-preview-tenet.mp4"
            result["ready"] = True
        return result


@router.get("/tts-lines")
async def get_tts_lines() -> list:
    return DEMO_TTS_LINES


@router.get("/scene-audio/{scene_id}")
async def get_scene_audio(scene_id: str) -> dict:
    return {"audio_url": "/demo-assets/scene-audio-tenet.mp3"}


router = APIRouter(prefix="/video", tags=["video"])

# Path to the cached demo video (relative to the monorepo root)
_REPO_ROOT = Path(__file__).parents[4]
_DEMO_VIDEO_PATH = _REPO_ROOT / "frontend" / "public" / "demo-assets" / "scene-preview-tenet.mp4"

DEMO_TTS_LINES = [
    {
        "speaker": "THE PROTAGONIST",
        "text": "We live in a twilight world. And there are no friends at dusk.",
        "audio_url": "/demo-assets/tts/protagonist_line1.mp3",
        "voice": "onyx",
        "scene": "Scene 2 — Kiev Opera Box",
    },
    {
        "speaker": "FAY",
        "text": "Your duty transcends national interests. This is about survival. Everyone's.",
        "audio_url": "/demo-assets/tts/fay_line1.mp3",
        "voice": "echo",
        "scene": "Scene 9 — Deck of the Boat",
    },
    {
        "speaker": "NEIL",
        "text": "What's happened, happened. Which is an expression of fate in the mechanics of the world. It's not a philosophy.",
        "audio_url": "/demo-assets/tts/neil_line1.mp3",
        "voice": "fable",
        "scene": "Scene 58 — Tallinn",
    },
    {
        "speaker": "BARBARA",
        "text": "It didn't load the gun. It un-fired it. Inverted entropy.",
        "audio_url": "/demo-assets/tts/barbara_line1.mp3",
        "voice": "shimmer",
        "scene": "Scene 19 — The Physics Lab",
    },
    {
        "speaker": "SATOR",
        "text": "I ordered things from the future once. Now I send things back.",
        "audio_url": "/demo-assets/tts/sator_line1.mp3",
        "voice": "alloy",
        "scene": "Scene 55 — Sator's Yacht",
    },
    {
        "speaker": "THE PROTAGONIST",
        "text": "Ignorance is our ammunition.",
        "audio_url": "/demo-assets/tts/protagonist_line2.mp3",
        "voice": "onyx",
        "scene": "Scene 47 — The Boat",
    },
    {
        "speaker": "NEIL",
        "text": "From my point of view, this is the end of a beautiful friendship.",
        "audio_url": "/demo-assets/tts/neil_line2.mp3",
        "voice": "fable",
        "scene": "Scene 84 — The Algorithm",
    },
]


async def _tts_audio_preview(text: str, voice: str = "onyx") -> str:
    """Call OpenAI TTS and return a base64 data URL for the generated audio."""
    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    response = await client.audio.speech.create(
        model=settings.OPENAI_TTS_MODEL,
        voice=voice,
        input=text[:4096],
        response_format="mp3",
    )
    audio_b64 = base64.b64encode(response.content).decode()
    return f"data:audio/mp3;base64,{audio_b64}"


@router.post("/generate")
async def generate_video(body: Any = None) -> dict:
    """
    Generate (or retrieve) a video preview.

    DEMO_MODE=True
      - If the cached MP4 exists on disk: return the static URL immediately.
      - Otherwise: fall back to OpenAI TTS and return an audio preview URL.

    DEMO_MODE=False
      - Attempt a Sora 2 video generation call.
      - On any failure: fall back to the TTS audio preview.
    """
    if settings.DEMO_MODE:
        if _DEMO_VIDEO_PATH.exists():
            return {
                "video_url": "/demo-assets/scene-preview-tenet.mp4",
                "source": "cached",
                "duration": 8,
                "has_audio": True,
                "scene": "Scene 3 — INT. BOX, CONCERT HALL — Kiev",
            }

        # Cached file not present — generate a TTS audio preview instead
        sample_line = DEMO_TTS_LINES[0]
        audio_url = await _tts_audio_preview(sample_line["text"], sample_line["voice"])
        return {
            "audio_url": audio_url,
            "source": "tts_fallback",
            "has_audio": True,
            "scene": sample_line["scene"],
            "note": "Video asset not found on disk; returning TTS audio preview.",
        }

    # Production path: attempt Sora 2
    try:
        client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        scene_prompt = (
            body.get("prompt", "A cinematic scene from a spy thriller.")
            if isinstance(body, dict)
            else "A cinematic scene from a spy thriller."
        )
        video_response = await client.videos.generate(
            model=settings.OPENAI_VIDEO_MODEL,
            prompt=scene_prompt,
            duration=8,
        )
        video_url = video_response.data[0].url
        return {
            "video_url": video_url,
            "source": "sora2",
            "duration": 8,
            "has_audio": False,
            "scene": scene_prompt,
        }
    except Exception as exc:  # noqa: BLE001
        # Graceful fallback to TTS audio preview
        try:
            prompt_text = (
                body.get("prompt", "A cinematic spy thriller scene.")
                if isinstance(body, dict)
                else "A cinematic spy thriller scene."
            )
            audio_url = await _tts_audio_preview(prompt_text)
            return {
                "audio_url": audio_url,
                "source": "tts_fallback",
                "has_audio": True,
                "error": str(exc),
                "note": "Sora 2 unavailable; returning TTS audio preview.",
            }
        except Exception as tts_exc:  # noqa: BLE001
            raise HTTPException(
                status_code=502,
                detail=f"Video generation failed: {exc}. TTS fallback also failed: {tts_exc}",
            ) from tts_exc


@router.get("/tts-lines")
async def get_tts_lines() -> list:
    return DEMO_TTS_LINES


@router.get("/scene-audio/{scene_id}")
async def get_scene_audio(scene_id: str) -> dict:
    return {"audio_url": "/demo-assets/scene-audio-tenet.mp3"}
