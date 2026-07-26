import os, sys, time, base64
import httpx
from openai import OpenAI

# Read API key
api_key = open("/Users/I528657/Documents/ZZ Personal/ManasHackathon/PocketFMHackathon/gitscriptai/.env").read().split("OPENAI_API_KEY=")[1].split("\n")[0].strip()
client = OpenAI(api_key=api_key)

STYLE = "cinematic portrait, film noir lighting, dark background, professional headshot, 4K, photorealistic, no text"

OUTPUT_DIR = "/Users/I528657/Documents/ZZ Personal/ManasHackathon/PocketFMHackathon/gitscriptai/frontend/public/assets/portraits"

characters = [
    ("protagonist", "A determined Black American male CIA operative in his 30s, intense focused expression, wearing tactical gear, cinematic lighting, spy thriller aesthetic"),
    ("neil", "A composed British male operative in his 30s, sandy hair, slight sardonic smile, wearing a suit, Tenet film aesthetic, spy thriller"),
    ("kat", "An elegant British woman in her mid-30s, sophisticated but fearful expression, wearing designer clothes, Tenet film noir aesthetic"),
    ("sator", "A powerful Russian oligarch male in his 50s, silver hair, cold calculating expression, expensive suit, menacing presence, spy thriller"),
    ("fay", "A calm professional male CIA handler in his 40s, neutral expression, classic suit, authoritative presence, spy thriller aesthetic"),
    ("barbara", "A sharp British female physicist in her 30s, intelligent expression, lab setting background, professional, spy thriller"),
    ("priya", "An elegant Indian woman in her 40s, sharp intelligent expression, Mumbai sophisticated style, arms dealer spy aesthetic"),
    ("wheeler", "A military male field commander in his 40s, tactical gear, competent expression, Tenet action aesthetic"),
    ("volkov", "A menacing Russian male enforcer in his 40s, scarred face, cold eyes, tactical gear, villain aesthetic, spy thriller"),
    ("mahir", "A capable male operative in his 30s, neutral focused expression, tactical gear, spy thriller"),
]

succeeded = []
failed = []

for char_id, desc in characters:
    print(f"Generating {char_id}...", flush=True)
    try:
        response = client.images.generate(
            model="gpt-image-1",
            prompt=f"{desc}. {STYLE}",
            size="1024x1024",
            quality="medium",
            n=1
        )
        # gpt-image-1 returns base64 by default
        b64_data = response.data[0].b64_json
        if b64_data:
            img_bytes = base64.b64decode(b64_data)
        else:
            url = response.data[0].url
            img_bytes = httpx.get(url, timeout=60).content
        path = os.path.join(OUTPUT_DIR, f"{char_id}.png")
        with open(path, "wb") as f:
            f.write(img_bytes)
        size_kb = len(img_bytes) // 1024
        print(f"  OK {char_id}.png saved ({size_kb}KB)", flush=True)
        succeeded.append((char_id, size_kb))
        # Small delay to avoid rate limits
        time.sleep(1)
    except Exception as e:
        print(f"  FAILED {char_id}: {e}", flush=True)
        failed.append((char_id, str(e)))

print("\n=== SUMMARY ===")
print(f"Succeeded ({len(succeeded)}): {[c for c, _ in succeeded]}")
print(f"Failed ({len(failed)}): {[c for c, _ in failed]}")
# DALL-E 3 standard 1024x1024 = $0.040 per image
cost = len(succeeded) * 0.040
print(f"Estimated cost: ${cost:.3f} ({len(succeeded)} images x $0.040)")
