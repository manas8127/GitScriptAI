"""
openai_client.py — Async OpenAI helper wrappers.

All public functions:
  1. Check settings.DEMO_MODE first and raise DemoModeError if True.
  2. Are fully async (except get_client() which is synchronous).
  3. Accept an optional pre-built AsyncOpenAI client so tests can inject
     a mock without patching globals.

Usage
-----
    from app.utils.openai_client import chat_complete, DemoModeError
    from app.utils.cache import get_cached

    cached = get_cached("my_key")
    if cached:
        return cached
    try:
        result = await chat_complete(system="...", user="...")
    except DemoModeError:
        return {"error": "demo mode — no live AI calls"}
"""
from __future__ import annotations

import io
import logging
import os
from pathlib import Path
from typing import Any

from openai import AsyncOpenAI

from app.core.config import settings

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Custom exception
# ---------------------------------------------------------------------------

class DemoModeError(Exception):
    """
    Raised when settings.DEMO_MODE is True and no cached result is available.

    Callers should catch this and return the appropriate cached/stubbed
    response rather than propagating it to the client.
    """

    def __init__(self, operation: str) -> None:
        super().__init__(
            f"DEMO_MODE is enabled — live OpenAI call '{operation}' is blocked. "
            "Populate the cache for this key or disable DEMO_MODE to proceed."
        )
        self.operation = operation


# ---------------------------------------------------------------------------
# Client factory
# ---------------------------------------------------------------------------

def get_client(api_key: str | None = None) -> AsyncOpenAI:
    """
    Return a configured AsyncOpenAI client.

    Parameters
    ----------
    api_key:
        Override the API key.  If None, falls back to settings.OPENAI_API_KEY,
        then to the OPENAI_API_KEY environment variable.
    """
    key = api_key or settings.OPENAI_API_KEY or os.environ.get("OPENAI_API_KEY", "")
    if not key:
        logger.warning(
            "get_client: OPENAI_API_KEY is not set. "
            "Set it in .env or the environment before making live calls."
        )
    return AsyncOpenAI(api_key=key or None)


# ---------------------------------------------------------------------------
# Embeddings
# ---------------------------------------------------------------------------

async def embed_text(
    text: str,
    *,
    model: str | None = None,
    client: AsyncOpenAI | None = None,
) -> list[float]:
    """
    Embed *text* using the configured embedding model.

    Parameters
    ----------
    text:
        The string to embed.
    model:
        Override the embedding model.  Defaults to settings.OPENAI_EMBEDDING_MODEL.
    client:
        Optional pre-built client (useful for testing).

    Returns
    -------
    list[float]
        The embedding vector.

    Raises
    ------
    DemoModeError
        If settings.DEMO_MODE is True.
    """
    if settings.DEMO_MODE:
        raise DemoModeError("embed_text")

    _model = model or settings.OPENAI_EMBEDDING_MODEL
    _client = client or get_client()

    response = await _client.embeddings.create(
        model=_model,
        input=text,
        encoding_format="float",
    )
    return response.data[0].embedding


# ---------------------------------------------------------------------------
# Chat completion
# ---------------------------------------------------------------------------

async def chat_complete(
    system: str,
    user: str,
    *,
    model: str | None = None,
    json_mode: bool = False,
    temperature: float = 0.7,
    max_completion_tokens: int = 2048,
    client: AsyncOpenAI | None = None,
) -> str:
    """
    Call the chat completions API and return the assistant message text.

    Parameters
    ----------
    system:
        System prompt content.
    user:
        User turn content.
    model:
        Chat model to use.  Defaults to settings.OPENAI_CHAT_MODEL.
    json_mode:
        If True, sets response_format to {"type": "json_object"} and appends
        a reminder to the system prompt.
    temperature:
        Sampling temperature (0.0 – 2.0).
    max_completion_tokens:
        Maximum completion tokens.
    client:
        Optional pre-built client.

    Returns
    -------
    str
        The assistant's reply text.

    Raises
    ------
    DemoModeError
        If settings.DEMO_MODE is True.
    """
    if settings.DEMO_MODE:
        raise DemoModeError("chat_complete")

    _model = model or settings.OPENAI_CHAT_MODEL
    _client = client or get_client()

    system_prompt = system
    response_format: dict[str, Any] | None = None
    if json_mode:
        system_prompt = system + "\n\nYou MUST respond with valid JSON only."
        response_format = {"type": "json_object"}

    kwargs: dict[str, Any] = {
        "model": _model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user},
        ],
        "temperature": temperature,
        "max_completion_tokens": max_completion_tokens,
    }
    if response_format:
        kwargs["response_format"] = response_format

    response = await _client.chat.completions.create(**kwargs)
    return response.choices[0].message.content or ""


async def chat_complete_mini(
    system: str,
    user: str,
    *,
    json_mode: bool = False,
    temperature: float = 0.7,
    max_completion_tokens: int = 1024,
    client: AsyncOpenAI | None = None,
) -> str:
    """
    Convenience wrapper for chat_complete that uses the mini model
    (settings.OPENAI_MINI_MODEL) for cost-sensitive operations.

    Raises DemoModeError if settings.DEMO_MODE is True.
    """
    return await chat_complete(
        system=system,
        user=user,
        model=settings.OPENAI_MINI_MODEL,
        json_mode=json_mode,
        temperature=temperature,
        max_completion_tokens=max_completion_tokens,
        client=client,
    )


# ---------------------------------------------------------------------------
# Image generation (DALL-E 3)
# ---------------------------------------------------------------------------

async def generate_image(
    prompt: str,
    *,
    size: str = "1024x1024",
    quality: str = "standard",
    style: str = "vivid",
    model: str | None = None,
    client: AsyncOpenAI | None = None,
) -> str:
    """
    Generate an image using DALL-E 3 and return the URL.

    Parameters
    ----------
    prompt:
        Text description of the desired image.
    size:
        One of "1024x1024", "1792x1024", "1024x1792".
    quality:
        "standard" or "hd".
    style:
        "vivid" or "natural".
    model:
        Override the image model.  Defaults to settings.OPENAI_IMAGE_MODEL.
    client:
        Optional pre-built client.

    Returns
    -------
    str
        URL of the generated image (valid for ~60 minutes by default).

    Raises
    ------
    DemoModeError
        If settings.DEMO_MODE is True.
    """
    if settings.DEMO_MODE:
        raise DemoModeError("generate_image")

    _model = model or settings.OPENAI_IMAGE_MODEL
    _client = client or get_client()

    response = await _client.images.generate(
        model=_model,
        prompt=prompt,
        size=size,  # type: ignore[arg-type]
        quality=quality,  # type: ignore[arg-type]
        style=style,  # type: ignore[arg-type]
        n=1,
        response_format="url",
    )
    url = response.data[0].url
    if not url:
        raise RuntimeError("DALL-E 3 returned an empty URL.")
    return url


# ---------------------------------------------------------------------------
# Text-to-Speech (TTS-1-HD)
# ---------------------------------------------------------------------------

async def generate_tts(
    text: str,
    *,
    voice: str = "shimmer",
    speed: float = 1.0,
    output_path: str | None = None,
    model: str | None = None,
    client: AsyncOpenAI | None = None,
) -> bytes | str:
    """
    Convert *text* to speech using the TTS-1-HD model.

    Parameters
    ----------
    text:
        The text to synthesise (max ~4096 characters for a single call).
    voice:
        One of: alloy, echo, fable, onyx, nova, shimmer.
        Defaults to "shimmer" (warm, expressive — suits Bollywood drama).
    speed:
        Playback speed multiplier (0.25 – 4.0).
    output_path:
        If provided, the audio bytes are written to this path and the path
        string is returned.  If None, raw bytes are returned.
    model:
        Override the TTS model.  Defaults to settings.OPENAI_TTS_MODEL.
    client:
        Optional pre-built client.

    Returns
    -------
    bytes
        Raw MP3 audio bytes (if output_path is None).
    str
        Absolute path to the written file (if output_path is provided).

    Raises
    ------
    DemoModeError
        If settings.DEMO_MODE is True.
    """
    if settings.DEMO_MODE:
        raise DemoModeError("generate_tts")

    _model = model or settings.OPENAI_TTS_MODEL
    _client = client or get_client()

    response = await _client.audio.speech.create(
        model=_model,
        voice=voice,  # type: ignore[arg-type]
        input=text,
        speed=speed,
        response_format="mp3",
    )

    audio_bytes: bytes = response.read()

    if output_path:
        dest = Path(output_path).resolve()
        os.makedirs(dest.parent, exist_ok=True)
        dest.write_bytes(audio_bytes)
        logger.info("generate_tts: wrote %d bytes to %s", len(audio_bytes), dest)
        return str(dest)

    return audio_bytes


# ---------------------------------------------------------------------------
# Translation
# ---------------------------------------------------------------------------

async def translate_text(
    text: str,
    target_language: str,
    *,
    source_language: str | None = None,
    preserve_style: bool = True,
    client: AsyncOpenAI | None = None,
) -> str:
    """
    Translate *text* into *target_language* using GPT-4o.

    Parameters
    ----------
    text:
        Source text.
    target_language:
        Target language name or BCP-47 code (e.g. "Hindi", "en", "Tamil").
    source_language:
        Optional source language hint.  Auto-detected if not provided.
    preserve_style:
        If True, the prompt instructs the model to preserve dramatic tone
        and style (useful for script dialogue).
    client:
        Optional pre-built client.

    Returns
    -------
    str
        Translated text.

    Raises
    ------
    DemoModeError
        If settings.DEMO_MODE is True.
    """
    if settings.DEMO_MODE:
        raise DemoModeError("translate_text")

    src_hint = f" from {source_language}" if source_language else ""
    style_hint = (
        " Preserve the dramatic tone, emotional intensity, and stylistic flourishes "
        "of the original — this is dialogue for an audio drama."
        if preserve_style
        else ""
    )

    system_prompt = (
        f"You are a professional translator specializing in creative and dramatic content.{style_hint}"
    )
    user_prompt = (
        f"Translate the following text{src_hint} into {target_language}. "
        f"Return only the translated text, no commentary.\n\n{text}"
    )

    return await chat_complete(
        system=system_prompt,
        user=user_prompt,
        model=settings.OPENAI_CHAT_MODEL,
        temperature=0.3,
        max_completion_tokens=4096,
        client=client,
    )


# ---------------------------------------------------------------------------
# Streaming chat (optional, used by websocket handler)
# ---------------------------------------------------------------------------

async def chat_complete_stream(
    system: str,
    user: str,
    *,
    model: str | None = None,
    temperature: float = 0.7,
    max_completion_tokens: int = 2048,
    client: AsyncOpenAI | None = None,
):
    """
    Async generator that streams chat completion chunks.

    Each yielded value is the delta text string from one chunk.
    Yields empty string for chunks with no content delta (e.g. finish_reason).

    Raises
    ------
    DemoModeError
        If settings.DEMO_MODE is True.
    """
    if settings.DEMO_MODE:
        raise DemoModeError("chat_complete_stream")

    _model = model or settings.OPENAI_CHAT_MODEL
    _client = client or get_client()

    async with _client.chat.completions.stream(
        model=_model,
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        temperature=temperature,
        max_completion_tokens=max_completion_tokens,
    ) as stream:
        async for chunk in stream:
            delta = chunk.choices[0].delta.content if chunk.choices else None
            yield delta or ""
