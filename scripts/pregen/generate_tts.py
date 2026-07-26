"""
Pre-generation script: TTS audio lines for the GitScript AI demo.

Generates 6 dialogue lines from "Naagin Ka Badla" (Episode 53 demo scene)
using OpenAI TTS-1-HD and saves them to frontend/public/demo-assets/tts/.

Usage:
    export OPENAI_API_KEY=sk-...
    python scripts/pregen/generate_tts.py

Output files match the audio_url paths served by GET /api/v1/video/tts-lines.
"""

import asyncio
import os
import sys
from pathlib import Path

from openai import AsyncOpenAI

# ---------------------------------------------------------------------------
# Lines sourced directly from backend/app/api/v1/video.py DEMO_TTS_LINES
# ---------------------------------------------------------------------------
TTS_LINES = [
    {
        "speaker": "VASUKI",
        "text": "Darr? The serpent does not know fear. It knows only patience — and hunger.",
        "voice": "shimmer",
        "filename": "vasuki_line1.mp3",
    },
    {
        "speaker": "RUDRA",
        "text": "You were supposed to be extinct. The Elder lied to protect you.",
        "voice": "onyx",
        "filename": "rudra_line1.mp3",
    },
    {
        "speaker": "THE ELDER",
        "text": (
            "The prophecy was never about extinction. It was about awakening. "
            "You are not the last — you are the first."
        ),
        "voice": "echo",
        "filename": "elder_line1.mp3",
    },
    {
        "speaker": "VASUKI",
        "text": "Then everything we were told... was a lie.",
        "voice": "shimmer",
        "filename": "vasuki_line2.mp3",
    },
    {
        "speaker": "RUDRA",
        "text": "Not a lie. A precaution. One we should have taken more seriously.",
        "voice": "onyx",
        "filename": "rudra_line2.mp3",
    },
    {
        "speaker": "THE ELDER",
        "text": "The white serpent does not die. She transforms.",
        "voice": "echo",
        "filename": "elder_line2.mp3",
    },
]


async def generate() -> None:
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        print("ERROR: OPENAI_API_KEY environment variable is not set.", file=sys.stderr)
        sys.exit(1)

    client = AsyncOpenAI(api_key=api_key)

    # Resolve output directory relative to the repo root (two levels up from this script)
    repo_root = Path(__file__).resolve().parent.parent.parent
    out_dir = repo_root / "frontend" / "public" / "demo-assets" / "tts"
    out_dir.mkdir(parents=True, exist_ok=True)

    print(f"Output directory: {out_dir}")
    print(f"Generating {len(TTS_LINES)} TTS lines with model tts-1-hd...\n")

    for line in TTS_LINES:
        path = out_dir / line["filename"]
        if path.exists():
            print(f"  SKIP  {line['filename']}  (already exists)")
            continue

        print(f"  GEN   [{line['speaker']}]  {line['filename']}  voice={line['voice']}")
        response = await client.audio.speech.create(
            model="tts-1-hd",
            voice=line["voice"],
            input=line["text"],
        )
        response.stream_to_file(str(path))
        print(f"        saved -> {path}")

    print("\nTTS generation complete.")


if __name__ == "__main__":
    asyncio.run(generate())
