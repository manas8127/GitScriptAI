# Add-On Features — Feasibility Analysis

## Verdict Summary

| Feature | Decision | Feasibility | Demo Value | Hours | Why |
| --- | --- | --- | --- | --- | --- |
| Multilingual (Indian language localization) | GO — pre-generated only | 7/10 | 8/10 | 4h | Direct Pocket FM business alignment. Tamil script next to Devanagari is visually arresting. |
| TTS dialogue in video | GO — ffmpeg merge | 7/10 | 8/10 | 5.5h | Enhances already-planned Sora video at near-zero marginal cost. Audio turns a tech demo into storytelling. |
| Character visual portraits in Knowledge Graph | GO — pre-generated DALL-E 3 | 8/10 | 9/10 | 3h | Highest ROI of all five. $1.20 in API calls, 3 hours build. Transforms graph from developer tool to visual story bible. |
| Dialogue rewriter (text formatter) | GO — full feature | 8/10 | 8/10 | 5.5h | Clearest AI-augmenting-creativity demo in the stack. Every judge immediately understands it. |
| Production Agent | GO — UI mock + one real GPT stream | 7/10 | 7/10 | 4h | Cap at 4 hours. Closing wow moment only. Cut entirely if core features are unstable at hour 28. |

**Total new hours: ~22h (parallelizable across 3 devs)**

---

## Feature 1: Multilingual — One-Click Indian Language Localization

### What it is

Not i18n. Not UI language switching. This is the pitch:

> "Pocket FM reaches 100 million listeners across 12 languages. A creator writes one Hindi script. GitScript instantly localizes it to Tamil, Bengali, Telugu, and Marathi — same dramatic beats, same character names, culturally adapted dialogue — with a voice preview in each language. One show becomes five shows."

### How it works

- Language selector in the editor toolbar (Hindi / Tamil / Telugu / Bengali / Marathi)
- Click → side-by-side split pane: Devanagari left, Tamil script right (Noto Sans fonts)
- TTS audio player at the bottom: hear the translated scene spoken
- All assets pre-generated — no live API calls during the demo

### Implementation

```python
# Translation — GPT-4o, temperature 0.3
response = openai.chat.completions.create(
    model="gpt-4o",
    messages=[{
        "role": "system",
        "content": "Professional script translator for Indian language drama. "
                   "Maintain: exact character names (never translate proper nouns), "
                   "dramatic tone, supernatural atmosphere. Preserve all stage directions."
    }, {
        "role": "user",
        "content": f"Translate to {target_language}:\n\n{scene_text}"
    }],
    temperature=0.3
)

# TTS — feed translated text directly, model switches language automatically
audio = openai.audio.speech.create(
    model="tts-1-hd", voice="nova", input=translated_text, speed=0.95
)
```

Pre-generate 3 scenes × 4 languages before the hackathon. Total cost: under $0.50.

### Demo moment (Beat 5, 3:20–3:50)

> "Episode 47 reaches 100 million listeners across India. In twelve languages."
> Click Tamil. Watch Devanagari become Tamil script. Hit play. Hear the scene.
> Click Hindi. Hear it back. "One show. One creator. One click."

### Hours: 4h (simplified — pre-generate only, skip live endpoint)

---

## Feature 2: TTS Dialogue in Scene Preview Video

### What it is

Characters in the generated Sora 2 video actually speak their dialogue lines. Not lip-synced (no model does this reliably yet) — cinematic visuals run while the assigned character voices narrate. The brain fills in the rest.

### How it works

```
Screenplay dialogue lines
        ↓
OpenAI TTS (tts-1) — one clip per character line, assigned voices
        ↓
ffmpeg concat → single audio track with 0.3s gaps between lines
        ↓
Sora 2 silent MP4 + audio track → ffmpeg merge → final MP4
```

**Sync strategy:** Generate TTS first, measure total audio duration, request Sora clip of matching length. Use wide-angle cinematic shots in the video prompt — mouths not visible, so sync mismatch is invisible.

```python
CHARACTER_VOICES = {
    "VASUKI": "shimmer",    # female, ethereal, ancient
    "RUDRA":  "onyx",       # deep, menacing, controlled
    "ELDER":  "echo",       # authoritative, aged
    "SNEHA":  "nova",       # warm, fearful
    "NARRATOR": "fable",    # dramatic storytelling
}

def merge_audio_video(video_path: str, audio_path: str) -> str:
    output = video_path.replace(".mp4", "_voiced.mp4")
    subprocess.run([
        "ffmpeg", "-i", video_path, "-i", audio_path,
        "-c:v", "copy", "-c:a", "aac", "-shortest", output
    ], check=True)
    return output
```

Pre-generate 3–5 scenes before demo. Button click plays cached MP4.

### Demo moment (Beat 4, 2:45–3:20)

The video plays. Then Vasuki speaks. Then Rudra responds. The room hears a scene that was text three minutes ago. For Pocket FM — an audio-first platform — this is the exact product promise made visceral.

### Hours: 5.5h | Additional cost: under $2

---

## Feature 3: Character Visual Portraits in Knowledge Graph

### What it is

Every character node in the Story Graph shows an AI-generated portrait. Click Vasuki's node — her face fills the detail panel alongside her episode history and relationship web.

### How it works

**Step 1 — Description extraction (GPT-4o):**
```python
# Extract physical description from script corpus
description = gpt4o_extract(f"Extract physical description of {name} from these scripts as JSON: "
                             "{hair, skin_tone, eyes, age_range, distinctive_features, supernatural_traits}")
```

**Step 2 — Portrait generation (DALL-E 3):**
```
"Character portrait of {name}, {age_range}, {description}.
Moody Bollywood supernatural aesthetic, deep teal and gold color palette,
high contrast dramatic lighting, painted portrait style.
Square composition, face fills 70% of frame. No text, no watermarks."
```

For Vasuki: add "serpentine eyes, iridescent skin undertones, ornate naag mani jewelry, cobra hood shadow behind her."

**Step 3 — Cytoscape node display:**
```javascript
style: [{
  selector: 'node[avatarUrl]',
  style: {
    'background-image': 'data(avatarUrl)',
    'background-fit': 'cover',
    'background-clip': 'node',
    'border-width': 3,
    'border-color': '#d4af37',  // gold for main characters
    'width': 70,
    'height': 70,
    'shape': 'ellipse',
  }
}]
```

Run the generation script once on 10 characters. Store in Supabase Storage (DALL-E URLs expire in 1 hour). Total cost: ~$1.20.

### Demo moment (Beat 3, 2:10–2:45)

Knowledge Graph opens. Instead of circles with names, faces stare back. Click Vasuki. Her portrait fills the panel — serpentine eyes, golden jewellery, dark dramatic lighting — alongside every episode she appears in and every relationship she holds. Judges can screenshot this. It ends up in their notes.

### Hours: 3h | Cost: ~$1.20

---

## Feature 4: Dialogue Rewriter (Text Formatter)

### What it is

Writer selects any dialogue in the Monaco editor → right-click → "Rewrite with AI" → a split diff panel slides up showing the original and the AI-improved version → Accept replaces in place.

Not redundant with AI PR Review — that's a post-commit, whole-script review. This is inline, during writing, at line level.

### How it works

```python
# POST /api/rewrite-dialogue
async def rewrite_dialogue(selected_text: str, character_names: list, scene_context: str):
    profiles = load_character_profiles()  # from /data/character_profiles.json fixture
    
    response = openai.chat.completions.create(
        model="gpt-4o-mini",   # cheaper, fast enough for focused task
        messages=[{
            "role": "system",
            "content": f"You are a dialogue editor for 'Naagin Ka Badla.' "
                       f"Character voice profiles:\n{profiles}\n"
                       f"Context:\n{scene_context}\n"
                       "Rewrite the dialogue: improve naturalness, subtext, character voice, pacing. "
                       "Remove clichés. Preserve speaker names and format exactly. "
                       "Return ONLY the rewritten dialogue."
        }, {
            "role": "user", "content": selected_text
        }]
    )
    return response.choices[0].message.content
```

Frontend: Monaco `editor.addAction()` for right-click → `MonacoDiffEditor` panel slides up → Accept uses `editor.executeEdits()`.

**Hard constraint for demo:** Pre-script the input. Use a known flat line ("Tumne mujhe dhoka diya") that always produces a demonstrably better rewrite with serpent metaphor and subtext. Never demo with a random line.

### Demo moment (Beat 2, 0:50–1:35)

Writer right-clicks a clichéd line. The diff appears. Left: "Tumne mujhe dhoka diya." Right: something cold, precise, with Vasuki's voice — a line that makes judges lean forward. Click Accept. The flat line is gone. The better line is in. No explanation needed.

### Hours: 5.5h | Cost: cents per call

---

## Feature 5: Production Agent (UI Mock)

### What it is

A three-column panel that appears when "Launch Production Agent" is clicked. It looks and feels like a real agent — task sidebar, streaming text output, artifact cards — but the connectors (email send, location database, calendar) are fake. One real GPT-4o-mini call generates the email content so the text is genuinely coherent, not hardcoded.

### How it works

```
Left column: Task checklist (setTimeout chains checking off)
Centre column: Agent stream (fake delays + one real GPT-4o-mini stream for email draft)
Right column: Artifact cards — email, location card with Unsplash image, Gantt table
```

**The one real call:**
```python
# POST /api/agent/production — streams via SSE
prompt = f"""Production coordinator for "Naagin Ka Badla."
Draft a professional shoot confirmation email to {cast_name} for Episode {ep}.
Include: shoot date, call time, scenes, location, wardrobe notes.
Under 200 words. Professional Bollywood production style."""
```

**The fake-but-convincing layer:**
```
"Parsing script for Episode 47..." → 800ms
"Identified cast: Priya Sharma, Arjun Kapoor, Ravi Verma..." → typewriter
"Checking location requirements: desert temple exterior, night shoot..." → typewriter
[Real GPT stream starts — email appears word by word]
"Generating location scouting brief for Rajasthan..." → typewriter + hardcoded card appears
"Building shoot schedule..." → Gantt table renders
```

**UI layout:**
```
┌──────────────────┬───────────────────────────┬───────────────────────┐
│  AGENT TASKS     │  AGENT STREAM             │  ARTIFACTS            │
│                  │                           │                       │
│ ✓ Parse script   │ > Drafting email to       │  [Email Draft]        │
│ ✓ Extract cast   │   Priya Sharma...         │  To: Priya Sharma     │
│ ⟳ Draft emails   │                           │  Re: Ep 47 Shoot      │
│ ○ Scout locs     │   Dear Priya,             │  [streaming text...]  │
│ ○ Build schedule │   Confirming call time    │                       │
│                  │   for Aug 14, 6:30 AM...  │  [Location Card]      │
│                  │                           │  Mehrangarh Fort      │
│                  │                           │  [fort image]         │
│                  │                           │  Rs 45,000/day        │
└──────────────────┴───────────────────────────┴───────────────────────┘
```

**Hard rule:** If judges ask "can we see it actually send?" — answer honestly: "The intelligence is real — it's reading the script and generating contextually accurate content. The SMTP connector is a one-afternoon integration we scoped out to focus on the creative AI layer." Judges respect scope discipline. Never claim it sends.

### Demo moment (Beat 6, 3:50–4:35)

"Episode 47 is ready. Launch Production Agent." Sidebar tasks tick off. Email appears word by word. Location card materialises with a real-looking Rajasthan fort. Gantt schedule renders. Narrator: "Same AI that helped write the episode now orchestrates the production. Script to screen. One platform."

### Hours: 4h (hard cap — cut if core features unstable at hour 28)

---

## Updated Demo Flow (5 minutes, all features)

| Time | Beat | Feature |
| --- | --- | --- |
| 0:00–0:20 | Opening pitch | — |
| 0:20–0:50 | Story Memory + Plot Hole Detection | Core |
| 0:50–1:35 | Dialogue Rewriter — right-click, diff, accept | New: Feature 4 |
| 1:35–2:10 | Git Commit + AI PR Review | Core |
| 2:10–2:45 | Knowledge Graph with character portraits | New: Feature 3 |
| 2:45–3:20 | Scene Preview Video with TTS character voices | New: Feature 2 |
| 3:20–3:50 | One-Click Tamil localization | New: Feature 1 |
| 3:50–4:35 | Production Agent launch | New: Feature 5 |
| 4:35–5:00 | Story Graph + close | Core |

---

## Updated Cost Estimate

| Existing features | ~$44 |
| --- | --- |
| Character portraits (10 × DALL-E 3) | $1.20 |
| TTS for video audio tracks | $2.00 |
| Translation pre-generation (3 scenes × 4 languages) | $0.50 |
| Production Agent GPT-4o-mini calls | $0.05 |
| Dialogue rewriter calls | $0.10 |
| **New feature total** | **~$4** |
| **Grand total** | **~$48 of $100** |

---

## Updated Tech Stack Additions

```
# New additions only
ffmpeg          — audio/video merge for TTS + Sora video
Noto Sans fonts — Tamil, Telugu, Bengali, Devanagari script rendering
fal-client      — Kling fallback for video (optional)
```

No new services. No new accounts. All new features use existing OpenAI SDK.

---

## Final Wow Moment Order (ranked by demo impact)

| Rank | Moment | Why |
| --- | --- | --- |
| 1 | Scene preview video plays with character voices | The room goes quiet. Audio + visual from text. |
| 2 | Dialogue rewriter — flat line becomes great line | Universal. No explanation needed. Every judge feels it. |
| 3 | Character portrait fills the Knowledge Graph node | Visual. Screenshot-able. "AI-generated show bible." |
| 4 | Retcon caught from 14 episodes ago | The original wow — technical credibility moment. |
| 5 | Tamil localization — one click, two scripts, two voices | Domain-specific knockout for Pocket FM judges. |
| 6 | Production Agent email streams in | Scope closer — "end-to-end platform" landing. |

The video with voices closes Beat 4. The Production Agent closes the show. Everything between builds to those two moments.
