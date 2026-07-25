"""
RAG-powered AI Script Intelligence service.
Detects plot holes, retcons, character inconsistencies using Story Memory.
"""
import uuid
import json
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from openai import AsyncOpenAI

from app.core.config import settings
from app.schemas.ai import (
    AIReviewResult, PlotHoleIssue, RetconWarning, CharacterIssue, DialogueSuggestion
)
from app.services.rag_service import retrieve_relevant_chunks

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)


async def run_ai_review(
    project_id: str,
    script_id: str,
    script_content: str,
    db: AsyncSession,
) -> AIReviewResult:
    """
    Full pipeline:
    1. Retrieve relevant past episode chunks (Story Memory / RAG)
    2. Ask GPT-4o to analyze for plot holes, retcons, character issues, dialogue
    3. Parse structured JSON response
    """
    context_chunks = await retrieve_relevant_chunks(
        project_id=project_id,
        query=script_content[:2000],
        top_k=10,
        db=db,
    )
    context_text = "\n\n---\n\n".join(
        f"[Episode {c['episode_number']}]\n{c['chunk_text']}" for c in context_chunks
    )

    system_prompt = """You are an expert story analyst for audio dramas.
Given a new script and context from past episodes, identify:
1. Plot holes (things that don't make logical sense)
2. Retcon warnings (things that contradict established facts from past episodes)
3. Character inconsistencies (characters acting out of character)
4. Dialogue improvement suggestions

Return ONLY valid JSON matching this schema:
{
  "plot_holes": [{"id": "...", "severity": "low|medium|high", "description": "...", "line_range": [start, end], "cited_episodes": ["ep_id"], "suggested_fix": "..."}],
  "retcon_warnings": [{"id": "...", "description": "...", "conflicting_episode_id": "...", "conflicting_episode_number": 0, "line_range": [0,0]}],
  "character_inconsistencies": [{"id": "...", "character_name": "...", "issue": "...", "line_range": [0,0], "evidence": "..."}],
  "dialogue_suggestions": [{"id": "...", "original_text": "...", "suggested_text": "...", "reason": "...", "line_range": [0,0]}],
  "overall_score": 85,
  "summary": "One paragraph summary of findings."
}"""

    user_message = f"""## Past Episode Context (Story Memory):
{context_text}

## New Script to Review:
{script_content}"""

    response = await client.chat.completions.create(
        model=settings.OPENAI_CHAT_MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message},
        ],
        response_format={"type": "json_object"},
        temperature=0.3,
    )

    raw = json.loads(response.choices[0].message.content)

    return AIReviewResult(
        id=str(uuid.uuid4()),
        script_id=script_id,
        status="complete",
        plot_holes=[PlotHoleIssue(id=str(uuid.uuid4()), **p) for p in raw.get("plot_holes", [])],
        retcon_warnings=[RetconWarning(id=str(uuid.uuid4()), **r) for r in raw.get("retcon_warnings", [])],
        character_inconsistencies=[CharacterIssue(id=str(uuid.uuid4()), **c) for c in raw.get("character_inconsistencies", [])],
        dialogue_suggestions=[DialogueSuggestion(id=str(uuid.uuid4()), **d) for d in raw.get("dialogue_suggestions", [])],
        overall_score=raw.get("overall_score", 0),
        summary=raw.get("summary", ""),
    )
