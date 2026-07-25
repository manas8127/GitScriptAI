"""
Story Graph extraction service.
Uses GPT-4o to extract characters, locations, events from all episodes.
"""
import uuid
import json
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from openai import AsyncOpenAI

from app.core.config import settings
from app.models.script import Script
from app.models.ai import Character
from app.schemas.ai import StoryGraph, GraphNode, GraphEdge

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)


async def build_story_graph(project_id: str, db: AsyncSession) -> StoryGraph:
    """Build a graph from the characters table + relationship extraction."""
    result = await db.execute(
        select(Character).where(Character.project_id == project_id)
    )
    characters = result.scalars().all()

    nodes: list[GraphNode] = []
    edges: list[GraphEdge] = []

    import math
    for i, char in enumerate(characters):
        angle = (2 * math.pi * i) / max(len(characters), 1)
        nodes.append(GraphNode(
            id=char.id,
            type="character",
            label=char.name,
            data={"description": char.description},
            x=400 + 300 * math.cos(angle),
            y=300 + 200 * math.sin(angle),
        ))
        # Add relationship edges
        try:
            relationships = json.loads(char.relationships_json)
            for rel in relationships:
                edges.append(GraphEdge(
                    id=str(uuid.uuid4()),
                    source=char.id,
                    target=rel.get("characterId", ""),
                    label=rel.get("relationshipType", "knows"),
                ))
        except (json.JSONDecodeError, TypeError):
            pass

    return StoryGraph(project_id=project_id, nodes=nodes, edges=edges)


async def extract_and_store_graph(project_id: str, db: AsyncSession) -> None:
    """
    Run GPT-4o over all scripts in a project to extract characters,
    locations, and relationships, then store in the characters table.
    """
    scripts_result = await db.execute(
        select(Script).where(Script.project_id == project_id)
        .order_by(Script.episode_number)
    )
    scripts = scripts_result.scalars().all()
    combined_text = "\n\n".join(
        f"[Episode {s.episode_number}]\n{s.content[:1000]}" for s in scripts[:20]
    )

    response = await client.chat.completions.create(
        model=settings.OPENAI_CHAT_MODEL,
        messages=[
            {
                "role": "system",
                "content": """Extract all named characters and their relationships from these audio drama episodes.
Return JSON: {"characters": [{"name": "...", "description": "...", "traits": ["..."], "firstEpisode": 1, "relationships": [{"characterName": "...", "type": "rival|ally|romantic|family|enemy"}]}]}""",
            },
            {"role": "user", "content": combined_text},
        ],
        response_format={"type": "json_object"},
        temperature=0.2,
    )

    data = json.loads(response.choices[0].message.content)

    # Clear existing characters
    from sqlalchemy import delete
    await db.execute(delete(Character).where(Character.project_id == project_id))

    for c in data.get("characters", []):
        char = Character(
            id=str(uuid.uuid4()),
            project_id=project_id,
            name=c.get("name", ""),
            description=c.get("description", ""),
            traits_json=json.dumps(c.get("traits", [])),
            first_appearance_episode=c.get("firstEpisode", 1),
            relationships_json=json.dumps(c.get("relationships", [])),
        )
        db.add(char)

    await db.commit()
