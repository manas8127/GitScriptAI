"""
Multilingual localization router — TENET Scene 47 demo.

Supported languages:
  fr  — French
  de  — German
  es  — Spanish
  ru  — Russian

Audio URL format: /assets/audio/multilingual/tts_scene47_{lang}_{line}.mp3
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import PlainTextResponse
from typing import List
from pydantic import BaseModel

router = APIRouter(prefix="/localization", tags=["localization"])


class SceneLine(BaseModel):
    scene_number: int
    speaker: str
    dialogue_original: str
    dialogue_translated: str
    audio_url: str


class EpisodeLocalization(BaseModel):
    episode_id: str
    language: str
    scenes: List[SceneLine]


# ---------------------------------------------------------------------------
# Source content — TENET Scene 47 (English)
# ---------------------------------------------------------------------------

_SOURCE_LINES = [
    {"scene_number": 1, "speaker": "THE PROTAGONIST",
     "dialogue_original": "We live in a twilight world. And there are no friends at dusk."},
    {"scene_number": 2, "speaker": "FAY",
     "dialogue_original": "Your duty transcends national interests. This is about survival. Everyone's."},
    {"scene_number": 3, "speaker": "NEIL",
     "dialogue_original": "What's happened, happened. Which is an expression of fate in the mechanics of the world. It's not a philosophy."},
]

_TRANSLATIONS: dict[str, list[str]] = {
    "fr": [
        "Nous vivons dans un monde crépusculaire. Et il n'y a pas d'amis au crépuscule.",
        "Votre devoir transcende les intérêts nationaux. Il s'agit de survie. Celle de tous.",
        "Ce qui s'est passé, s'est passé. C'est une expression du destin dans la mécanique du monde. Ce n'est pas une philosophie.",
    ],
    "de": [
        "Wir leben in einer Zwielichtwelt. Und es gibt keine Freunde in der Dämmerung.",
        "Ihre Pflicht übersteigt nationale Interessen. Es geht ums Überleben. Aller.",
        "Was geschehen ist, ist geschehen. Das ist ein Ausdruck des Schicksals in der Mechanik der Welt. Das ist keine Philosophie.",
    ],
    "es": [
        "Vivimos en un mundo crepuscular. Y no hay amigos al anochecer.",
        "Tu deber trasciende los intereses nacionales. Se trata de supervivencia. La de todos.",
        "Lo que ha pasado, ha pasado. Es una expresión del destino en la mecánica del mundo. No es una filosofía.",
    ],
    "ru": [
        "Мы живём в сумеречном мире. И на закате друзей не бывает.",
        "Ваш долг выходит за рамки национальных интересов. Речь идёт о выживании. Всех.",
        "Что случилось — то случилось. Это выражение судьбы в механике мира. Это не философия.",
    ],
}

_SUPPORTED_LANGUAGES = {"fr", "de", "es", "ru"}
_LANGUAGE_NAMES = {"fr": "French", "de": "German", "es": "Spanish", "ru": "Russian"}


def _build_scenes(language: str) -> List[SceneLine]:
    translations = _TRANSLATIONS[language]
    scenes: List[SceneLine] = []
    for idx, source in enumerate(_SOURCE_LINES):
        line_number = idx + 1
        scenes.append(SceneLine(
            scene_number=source["scene_number"],
            speaker=source["speaker"],
            dialogue_original=source["dialogue_original"],
            dialogue_translated=translations[idx],
            audio_url=f"/assets/audio/multilingual/tts_scene47_{language}_{line_number}.mp3",
        ))
    return scenes


@router.get("/episode/{episode_id}/{language}", response_model=EpisodeLocalization)
def get_episode_localization(episode_id: str, language: str) -> EpisodeLocalization:
    lang = language.strip().lower()
    if lang not in _SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail=f"Language '{language}' not supported. Supported: {', '.join(sorted(_SUPPORTED_LANGUAGES))}.",
        )
    return EpisodeLocalization(episode_id=episode_id, language=lang, scenes=_build_scenes(lang))


@router.get("/export/{episode_id}/{language}", response_class=PlainTextResponse)
def export_episode_localization(episode_id: str, language: str) -> PlainTextResponse:
    lang = language.strip().lower()
    if lang not in _SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail=f"Language '{language}' not supported. Supported: {', '.join(sorted(_SUPPORTED_LANGUAGES))}.",
        )
    lang_name = _LANGUAGE_NAMES[lang]
    scenes = _build_scenes(lang)
    lines = [f"TENET — Scene 47", f"Language: {lang_name}", ""]
    for scene in scenes:
        lines.append(f"[Scene {scene.scene_number}] {scene.speaker}")
        lines.append(scene.dialogue_translated)
        lines.append("")
    return PlainTextResponse(content="\n".join(lines).strip())

