"""
Pre-generation script: Character portrait images for the GitScript AI demo.

Generates DALL-E 3 portraits for all 10 main characters of "Naagin Ka Badla"
and saves them to frontend/public/assets/portraits/{character_id}.png.

Portrait prompts are sourced from data/seed/characters_data.py — each character's
portrait_prompt field is a carefully tuned supernatural Bollywood cinematic description.

Usage:
    export OPENAI_API_KEY=sk-...
    python scripts/pregen/generate_portraits.py

DALL-E 3 rate limit: 5 images/minute on tier-1. The script waits 13 seconds
between requests to stay within the limit. Pass --force to overwrite existing files.

Cost estimate: 10 images x $0.040 (1024x1024 standard) = ~$0.40
              10 images x $0.080 (1024x1024 hd)       = ~$0.80
Use --quality hd for final assets; default is 'standard' for rapid iteration.
"""

import argparse
import os
import sys
import time
from pathlib import Path

import requests

# ---------------------------------------------------------------------------
# Character data — mirrors data/seed/characters_data.py CHARACTERS list.
# portrait_prompt and id fields kept in sync with the seed data.
# ---------------------------------------------------------------------------
CHARACTERS = [
    {
        "id": "char_001",
        "name": "Vasuki",
        "portrait_prompt": (
            "Portrait of Vasuki, a supernatural thriller character. A strikingly beautiful Indian woman, "
            "late twenties, with luminous pale skin, long jet-black hair, and striking copper-gold eyes with "
            "vertical slit pupils barely visible. She wears a deep crimson silk saree edged with gold serpent "
            "embroidery. Around her neck, a pulsing crimson gemstone — the Naagmani. The background is dark "
            "forest at night, emerald mist curling around ancient stone. Mood: ancient power, barely contained grief, "
            "dangerous grace. Cinematic lighting, rich jewel tones, high detail. Bollywood supernatural aesthetic."
        ),
    },
    {
        "id": "char_002",
        "name": "Rudra Pratap Singh",
        "portrait_prompt": (
            "Portrait of Rudra Pratap Singh, the antagonist of a supernatural Bollywood thriller. "
            "A commanding Indian man in his early fifties, silver hair swept back, sharp authoritative features. "
            "He wears an immaculate white kurta with subtle gold embroidery, and a heavy iron ring on his right hand. "
            "He stands on the veranda of a ruined Rajputana haveli, desert landscape visible behind him. "
            "Expression: controlled, watchful, carrying the weight of inherited sin. "
            "Lighting: golden hour, long shadows. Mood: old power, cold menace, subtle fear beneath the surface. "
            "Cinematic, rich colour palette."
        ),
    },
    {
        "id": "char_003",
        "name": "The Elder",
        "portrait_prompt": (
            "Portrait of The Elder, an ancient serpent guardian from a supernatural Bollywood thriller. "
            "A tall, lean Indian man appearing to be in his seventies, shaved head, deeply weathered dark skin. "
            "His eyes are entirely solid gold — no iris, no white. He wears ancient white and gold robes, "
            "serpent motifs woven into the fabric. He stands in the Naag Lok realm: emerald mist, ancient stone "
            "columns carved with serpent reliefs. Expression: ancient grief, absolute authority, timeless patience. "
            "Mood: otherworldly, sacred, profoundly sorrowful. Cinematic lighting from below, gold and green tones."
        ),
    },
    {
        "id": "char_004",
        "name": "Priya Sharma",
        "portrait_prompt": (
            "Portrait of Priya Sharma, a young writer and researcher character from a supernatural Bollywood thriller. "
            "An Indian woman in her mid-twenties, intelligent and alert expression, dark hair in a practical bun, "
            "wire-rimmed glasses. She wears a simple kurta and carries a weathered leather notebook. "
            "Background: a cluttered Delhi archive room, shelves of old documents and ledgers. "
            "Mood: sharp intelligence, slightly dishevelled from too many late nights, quietly determined. "
            "Warm ambient lighting, realistic cinematic style."
        ),
    },
    {
        "id": "char_005",
        "name": "Vikram Malhotra",
        "portrait_prompt": (
            "Portrait of Vikram Malhotra, a police inspector from a supernatural Bollywood thriller. "
            "An Indian man in his late thirties, rugged features, tired intelligent eyes, slight stubble. "
            "He wears a police uniform with the collar open, tie loosened. A leather field journal is in his "
            "breast pocket. Background: a police station office at night, case files and maps pinned to the wall "
            "behind him. Mood: determined, weary, quietly confronting something he cannot explain. "
            "Harsh fluorescent lighting softened by one warm desk lamp. Cinematic realism."
        ),
    },
    {
        "id": "char_006",
        "name": "Dr. Meera Iyer",
        "portrait_prompt": (
            "Portrait of Dr. Meera Iyer, a historian from a supernatural Bollywood thriller. "
            "An Indian woman in her mid-fifties, silver-streaked black hair worn in a loose braid, "
            "reading glasses pushed up on her forehead, academic but elegant cotton saree. "
            "She sits at a desk covered in ancient manuscripts and open books, one of which shows "
            "illustrated serpent deity artwork. Expression: deeply engaged, warmly intelligent, "
            "carrying the weight of knowing things others dismiss. Mood: scholarly authority, quiet wonder. "
            "Warm golden desk lamp lighting, book-lined study background."
        ),
    },
    {
        "id": "char_007",
        "name": "Rajan Seth",
        "portrait_prompt": (
            "Portrait of Rajan Seth, a corrupt politician from a supernatural Bollywood thriller. "
            "An Indian man in his late fifties, prosperous and polished, expensive kurta-pajama, "
            "salt-and-pepper well-groomed hair. Expression: superficially warm with calculating eyes. "
            "He stands in a ministerial office — Indian flag behind him, framed certificates on the wall. "
            "Mood: the comfortable confidence of a man who has never faced consequences, with the first "
            "hairline crack of fear beginning to show. Cinematic portrait lighting, political setting."
        ),
    },
    {
        "id": "char_008",
        "name": "Kavya",
        "portrait_prompt": (
            "Portrait of Kavya, a young woman who becomes supernaturally possessed in a Bollywood thriller. "
            "An Indian woman in her mid-twenties, pretty and approachable with warm expressive eyes. "
            "The portrait is split: left half shows her normal self — casual jeans, bright kurta, laughing. "
            "Right half shows her possessed state — the same face, but the eyes now gold-ringed, "
            "skin slightly iridescent with faint scale-like patterns at the temples, expression distant and ancient. "
            "Background transitions from bright Delhi apartment to dark jungle. "
            "Mood: the contrast between the ordinary and the supernatural inhabiting the same body."
        ),
    },
    {
        "id": "char_009",
        "name": "The Blind Seer",
        "portrait_prompt": (
            "Portrait of The Blind Seer, an enigmatic figure from a supernatural Bollywood thriller. "
            "A gender-neutral figure seated cross-legged on ancient stone in the centre of a jungle temple. "
            "Clothed entirely in white — white robes, white veil covering the face, white-wrapped hands. "
            "The veil is translucent enough to suggest no eyes beneath it — just smooth skin. "
            "Serpent carvings on the stone behind them. Emerald mist at the edges of the frame. "
            "Mood: profound mystery, ancient authority, the uncanny. "
            "Soft diffused light from an unknown source. No shadow. Supernatural realism."
        ),
    },
    {
        "id": "char_010",
        "name": "Seraphina",
        "portrait_prompt": (
            "Portrait of Seraphina, a white serpent spirit from a supernatural Bollywood thriller. "
            "A translucent, luminous figure — a beautiful Indian woman seen through a veil of golden light, "
            "as if glimpsed in a waking dream. Her form is half-human, half-serpent: the lower body "
            "trails into ivory-white serpentine scales, but the scales seem to dissolve at the edges "
            "into light. She holds the Naagmani — a deep crimson gem — in both hands, as if offering it. "
            "Expression: deep sorrow, complete love, absolute peace. "
            "Background: the Jungle Shrine in 1847, night, before the fire. "
            "Mood: sacred, tragic, the beauty of something irretrievably lost. Painterly, luminous."
        ),
    },
]

# Seconds to pause between API calls to respect DALL-E 3 rate limit (5 img/min on tier-1).
RATE_LIMIT_PAUSE = 13


def generate_portrait(
    client_headers: dict,
    character: dict,
    out_dir: Path,
    quality: str,
    force: bool,
) -> None:
    """Request one DALL-E 3 image and save it as {character_id}.png."""
    dest = out_dir / f"{character['id']}.png"

    if dest.exists() and not force:
        print(f"  SKIP  {dest.name}  (already exists — use --force to overwrite)")
        return

    print(f"  GEN   {character['id']}  ({character['name']})  quality={quality}")

    payload = {
        "model": "dall-e-3",
        "prompt": character["portrait_prompt"],
        "n": 1,
        "size": "1024x1024",
        "quality": quality,
        "response_format": "url",
    }

    resp = requests.post(
        "https://api.openai.com/v1/images/generations",
        headers=client_headers,
        json=payload,
        timeout=120,
    )

    if resp.status_code != 200:
        print(
            f"  ERROR {character['id']}: HTTP {resp.status_code}  {resp.text[:200]}",
            file=sys.stderr,
        )
        return

    image_url = resp.json()["data"][0]["url"]

    # Download the image from the temporary DALL-E URL.
    img_resp = requests.get(image_url, timeout=60)
    img_resp.raise_for_status()

    dest.write_bytes(img_resp.content)
    print(f"        saved -> {dest}  ({len(img_resp.content) // 1024} KB)")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate DALL-E 3 character portraits for the GitScript AI demo."
    )
    parser.add_argument(
        "--quality",
        choices=["standard", "hd"],
        default="standard",
        help="DALL-E 3 image quality (default: standard). Use 'hd' for final demo assets.",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Overwrite existing portrait files.",
    )
    parser.add_argument(
        "--characters",
        nargs="+",
        metavar="CHAR_ID",
        help="Generate only specific character IDs (e.g. char_001 char_003).",
    )
    args = parser.parse_args()

    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        print("ERROR: OPENAI_API_KEY environment variable is not set.", file=sys.stderr)
        sys.exit(1)

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    repo_root = Path(__file__).resolve().parent.parent.parent
    out_dir = repo_root / "frontend" / "public" / "assets" / "portraits"
    out_dir.mkdir(parents=True, exist_ok=True)

    characters_to_generate = CHARACTERS
    if args.characters:
        id_set = set(args.characters)
        characters_to_generate = [c for c in CHARACTERS if c["id"] in id_set]
        if not characters_to_generate:
            print(f"ERROR: None of the specified IDs found: {args.characters}", file=sys.stderr)
            sys.exit(1)

    total = len(characters_to_generate)
    print(f"Output directory: {out_dir}")
    print(f"Generating {total} portrait(s) at quality={args.quality}...\n")
    if args.quality == "hd":
        print(f"  Estimated cost: ~${total * 0.08:.2f} (HD) or ~${total * 0.04:.2f} (standard)\n")

    for i, character in enumerate(characters_to_generate):
        generate_portrait(headers, character, out_dir, args.quality, args.force)

        # Pause between requests — skip after the last one.
        if i < total - 1:
            print(f"        waiting {RATE_LIMIT_PAUSE}s (rate limit)...")
            time.sleep(RATE_LIMIT_PAUSE)

    print("\nPortrait generation complete.")


if __name__ == "__main__":
    main()
