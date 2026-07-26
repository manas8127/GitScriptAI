"""
ffmpeg.py — Subprocess wrappers for FFmpeg audio/video operations.

All functions handle the case where FFmpeg is not installed:
  - FileNotFoundError is caught and re-raised as RuntimeError with a clear message.
  - Non-zero exit codes raise RuntimeError with the captured stderr output.

None of the functions import from other app modules, so they can be used
from any layer without circular-import risk.
"""
from __future__ import annotations

import logging
import os
import subprocess
import tempfile
from pathlib import Path
from typing import Sequence

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Availability check
# ---------------------------------------------------------------------------

def check_ffmpeg_available() -> bool:
    """
    Return True if the `ffmpeg` binary is reachable on PATH, False otherwise.

    Never raises — all exceptions are swallowed intentionally so callers can
    branch on the boolean result.
    """
    try:
        result = subprocess.run(
            ["ffmpeg", "-version"],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=10,
        )
        return result.returncode == 0
    except FileNotFoundError:
        logger.warning("ffmpeg binary not found on PATH.")
        return False
    except Exception as exc:  # noqa: BLE001
        logger.warning("ffmpeg availability check failed: %s", exc)
        return False


# ---------------------------------------------------------------------------
# Internal helper
# ---------------------------------------------------------------------------

def _run(cmd: Sequence[str], *, description: str) -> subprocess.CompletedProcess:
    """
    Run *cmd* and return the CompletedProcess.

    Raises
    ------
    RuntimeError
        If ffmpeg is not found or exits with a non-zero code.
    """
    try:
        proc = subprocess.run(
            list(cmd),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=300,  # 5-minute hard timeout
        )
    except FileNotFoundError as exc:
        raise RuntimeError(
            "ffmpeg is not installed or not on PATH. "
            "Install it with: brew install ffmpeg (macOS) or apt-get install ffmpeg (Linux)."
        ) from exc

    if proc.returncode != 0:
        stderr_text = proc.stderr.decode(errors="replace")
        raise RuntimeError(
            f"ffmpeg {description} failed (exit {proc.returncode}):\n{stderr_text}"
        )

    logger.debug("ffmpeg %s succeeded: %s", description, " ".join(str(c) for c in cmd))
    return proc


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

def mux_video_audio(
    video_path: str,
    audio_path: str,
    output_path: str,
) -> str:
    """
    Mux an existing video track with an audio track and write the result.

    The video stream is copied without re-encoding; the audio is encoded as
    AAC.  The output is trimmed to the shorter of the two inputs.

    Parameters
    ----------
    video_path:
        Path to the source video file (any format ffmpeg can read).
    audio_path:
        Path to the source audio file (any format ffmpeg can read).
    output_path:
        Destination path for the muxed file.  The parent directory must exist.

    Returns
    -------
    str
        Absolute path to the created output file.

    Raises
    ------
    RuntimeError
        If ffmpeg is not found or the operation fails.
    """
    video_path = str(Path(video_path).resolve())
    audio_path = str(Path(audio_path).resolve())
    output_path = str(Path(output_path).resolve())

    # Ensure the output directory exists
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    cmd = [
        "ffmpeg",
        "-y",               # overwrite output if it exists
        "-i", video_path,
        "-i", audio_path,
        "-c:v", "copy",     # copy video stream — no re-encode
        "-c:a", "aac",      # encode audio to AAC
        "-b:a", "192k",
        "-shortest",        # trim to shorter stream
        output_path,
    ]

    _run(cmd, description="mux_video_audio")
    logger.info("mux_video_audio: wrote %s", output_path)
    return output_path


def concat_audio_files(
    input_paths: list[str],
    output_path: str,
    gap_ms: int = 300,
) -> str:
    """
    Concatenate multiple audio files with an optional silence gap between each.

    A temporary silence file of *gap_ms* milliseconds is generated via ffmpeg
    and interleaved between each input.  The final concatenated result is
    written to *output_path*.

    Parameters
    ----------
    input_paths:
        Ordered list of audio file paths to concatenate.
    output_path:
        Destination path for the concatenated audio file.
    gap_ms:
        Duration of the silence gap to insert between files, in milliseconds.
        Defaults to 300 ms.  Pass 0 to disable gaps.

    Returns
    -------
    str
        Absolute path to the created output file.

    Raises
    ------
    ValueError
        If *input_paths* is empty.
    RuntimeError
        If ffmpeg is not found or any operation fails.
    """
    if not input_paths:
        raise ValueError("concat_audio_files: input_paths must not be empty.")

    output_path = str(Path(output_path).resolve())
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    # Fast path — single file, no concatenation needed
    if len(input_paths) == 1:
        import shutil
        shutil.copy2(input_paths[0], output_path)
        return output_path

    with tempfile.TemporaryDirectory(prefix="gitscript_ffmpeg_") as tmpdir:
        segments: list[str] = []

        # Optionally generate a silence segment
        silence_path: str | None = None
        if gap_ms > 0:
            silence_path = os.path.join(tmpdir, "silence.wav")
            gap_sec = gap_ms / 1000.0
            _run(
                [
                    "ffmpeg", "-y",
                    "-f", "lavfi",
                    "-i", f"anullsrc=r=44100:cl=stereo",
                    "-t", str(gap_sec),
                    "-ar", "44100",
                    silence_path,
                ],
                description="generate_silence",
            )

        for idx, src in enumerate(input_paths):
            segments.append(str(Path(src).resolve()))
            if silence_path is not None and idx < len(input_paths) - 1:
                segments.append(silence_path)

        # Build a concat list file  (ffmpeg concat demuxer format)
        concat_list_path = os.path.join(tmpdir, "concat.txt")
        with open(concat_list_path, "w", encoding="utf-8") as fh:
            for seg in segments:
                # ffmpeg concat demuxer requires forward-slashes and proper escaping
                escaped = seg.replace("'", "'\\''")
                fh.write(f"file '{escaped}'\n")

        _run(
            [
                "ffmpeg", "-y",
                "-f", "concat",
                "-safe", "0",
                "-i", concat_list_path,
                "-c", "copy",
                output_path,
            ],
            description="concat_audio_files",
        )

    logger.info("concat_audio_files: wrote %s (%d segments)", output_path, len(segments))
    return output_path


def extract_audio(
    video_path: str,
    output_path: str,
    audio_codec: str = "pcm_s16le",
    sample_rate: int = 44100,
) -> str:
    """
    Extract the audio track from *video_path* and write it to *output_path*.

    Parameters
    ----------
    video_path:
        Source video file.
    output_path:
        Destination audio file (extension determines container format).
    audio_codec:
        FFmpeg audio codec name.  Defaults to 'pcm_s16le' (uncompressed WAV).
    sample_rate:
        Output sample rate in Hz.  Defaults to 44100.

    Returns
    -------
    str
        Absolute path to the extracted audio file.
    """
    video_path = str(Path(video_path).resolve())
    output_path = str(Path(output_path).resolve())
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    cmd = [
        "ffmpeg", "-y",
        "-i", video_path,
        "-vn",                     # drop video stream
        "-acodec", audio_codec,
        "-ar", str(sample_rate),
        output_path,
    ]

    _run(cmd, description="extract_audio")
    logger.info("extract_audio: wrote %s", output_path)
    return output_path


def get_duration_seconds(media_path: str) -> float:
    """
    Return the duration of a media file in seconds using ffprobe.

    Returns 0.0 if ffprobe is unavailable or the query fails.
    """
    try:
        proc = subprocess.run(
            [
                "ffprobe",
                "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                str(Path(media_path).resolve()),
            ],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=30,
        )
        if proc.returncode == 0:
            return float(proc.stdout.decode().strip())
    except (FileNotFoundError, ValueError, subprocess.TimeoutExpired) as exc:
        logger.warning("get_duration_seconds failed for %s: %s", media_path, exc)
    return 0.0
