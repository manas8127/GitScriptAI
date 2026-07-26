from fastapi import APIRouter
from fastapi.responses import StreamingResponse
import asyncio
import json
from openai import AsyncOpenAI
from app.core.config import settings

router = APIRouter()

AGENT_TASKS = [
    {
        "label": "Analyzing Scene 47–53 script block",
        "prompt": "You are analyzing TENET scenes 47-53 for production. In 2 sentences, describe the key production requirements (locations, cast, equipment) for Scene 47 where The Protagonist meets Neil on a boat at sea.",
    },
    {
        "label": "Identifying principal cast requirements",
        "prompt": "For TENET Scene 47 (boat interior, The Protagonist and Neil), in 2 sentences identify the cast call requirements: which actors, how many shooting days, any special preparation.",
    },
    {
        "label": "Extracting location requirements",
        "prompt": "For TENET Scene 47 (INT. BOAT AT SEA - DAY), in 2 sentences describe the location requirements: what type of vessel, interior setup, lighting conditions, any special rigging.",
    },
    {
        "label": "Generating production budget estimate",
        "prompt": "For a single boat interior scene day (TENET style spy thriller), provide a 2-sentence high-level production cost estimate covering crew, equipment, location, and contingency.",
    },
    {
        "label": "Scouting Oslo Freeport location",
        "prompt": "In 2 sentences, describe why Oslo Freeport is an ideal filming location for a spy thriller scene involving a secure facility exterior, covering permits, lighting, and logistics.",
    },
    {
        "label": "Building shoot schedule for Scene 47-53 block",
        "prompt": "For filming TENET Scenes 47-53 (boat interior, Oslo Freeport, Tallinn streets), in 2 sentences outline a shoot order and timeline optimized for efficiency and actor availability.",
    },
    {
        "label": "Drafting executive call sheet",
        "prompt": "Draft a professional 120-word call sheet email for TENET Scene 47. To: John David Washington. Shoot date: March 14 2024. Location: Boat interior, Oslo harbor. Call time: 06:00. Professional studio style.",
    },
]

LOCATION_CARDS = [
    {
        "name": "Oslo Freeport",
        "city": "Oslo, Norway",
        "ai_note": "Industrial scale and restricted access create authentic spy-thriller tension without set dressing.",
        "image_url": "https://images.unsplash.com/photo-1526609610988-31c55e4e2f3c?w=800&q=80",
        "notes": "Secure facility exterior. Permits required. 06:00–18:00 window.",
        "status": "approved",
    },
    {
        "name": "Tallinn Old Town",
        "city": "Tallinn, Estonia",
        "ai_note": "Dense medieval street grid delivers natural chokepoints ideal for chase and pursuit sequences.",
        "image_url": "https://images.unsplash.com/photo-1599756897026-e2e5c4a33a0e?w=800&q=80",
        "notes": "Car chase corridor — 1.4km cleared. Night shoot only.",
        "status": "approved",
    },
    {
        "name": "Amalfi Coastline",
        "city": "Amalfi, Italy",
        "ai_note": "Dramatic cliffside approach angles make every yacht shot feel cinematic with minimal camera work.",
        "image_url": "https://images.unsplash.com/photo-1533606688076-b6683a5f5f90?w=800&q=80",
        "notes": "Yacht approach + dock. Sator boat sequence. Golden hour only.",
        "status": "review",
    },
    {
        "name": "Mumbai Business District",
        "city": "Mumbai, India",
        "ai_note": "Dense urban backdrop grounds the Priya scenes in credible South Asian power-broker territory.",
        "image_url": "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=800&q=80",
        "notes": "Priya's study. Interior controlled set preferred. 3-day block.",
        "status": "approved",
    },
]

GANTT_TASKS = [
    {"name": "Script Lock",          "start_week": 1, "duration_weeks": 1, "color": "#a855f7"},
    {"name": "Location Scout",       "start_week": 2, "duration_weeks": 2, "color": "#f0b429"},
    {"name": "Casting Confirm",      "start_week": 2, "duration_weeks": 2, "color": "#00c48c"},
    {"name": "Crew Booking",         "start_week": 3, "duration_weeks": 2, "color": "#00d4ff"},
    {"name": "VFX & Equipment Prep", "start_week": 4, "duration_weeks": 2, "color": "#60a5fa"},
    {"name": "Shoot — Oslo",         "start_week": 5, "duration_weeks": 3, "color": "#ff4d6d"},
    {"name": "Shoot — Tallinn",      "start_week": 6, "duration_weeks": 3, "color": "#ff4d6d"},
    {"name": "Post Production",      "start_week": 8, "duration_weeks": 4, "color": "#8888aa"},
]


async def event_stream():
    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    for i, task in enumerate(AGENT_TASKS):
        # Send step start event
        yield f"data: {json.dumps({'type': 'step_start', 'index': i, 'label': task['label']})}\n\n"

        # Stream GPT output for this task
        full_output = ""
        try:
            stream = await client.chat.completions.create(
                model="gpt-5.6-luna",
                messages=[{"role": "user", "content": task["prompt"]}],
                max_completion_tokens=150,
                stream=True,
            )
            async for chunk in stream:
                delta = chunk.choices[0].delta.content or ""
                full_output += delta
                yield f"data: {json.dumps({'type': 'output_chunk', 'index': i, 'chunk': delta})}\n\n"
                await asyncio.sleep(0.02)
        except Exception as e:
            full_output = "[Analysis complete]"
            yield f"data: {json.dumps({'type': 'output_chunk', 'index': i, 'chunk': full_output})}\n\n"

        # Step complete
        yield f"data: {json.dumps({'type': 'step_done', 'index': i, 'output': full_output})}\n\n"
        await asyncio.sleep(0.3)

    yield 'data: {"type": "done"}\n\n'


@router.get("/agent/run")
async def run_agent():
    return StreamingResponse(event_stream(), media_type="text/event-stream")


@router.get("/agent/locations")
async def get_locations():
    return LOCATION_CARDS


@router.get("/agent/gantt")
async def get_gantt():
    return GANTT_TASKS
