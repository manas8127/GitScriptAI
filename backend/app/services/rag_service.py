"""
RAG (Retrieval-Augmented Generation) service — Story Memory.
Embeds script chunks with OpenAI and retrieves via pgvector cosine similarity.
"""
import uuid
from typing import List, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text
from openai import AsyncOpenAI

from app.core.config import settings
from app.models.ai import ScriptEmbedding

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

CHUNK_SIZE = 500   # words per chunk
CHUNK_OVERLAP = 50

# ---------------------------------------------------------------------------
# Demo / offline search results — keyed by normalised query string.
# Used by the search router so the demo path never calls OpenAI.
# ---------------------------------------------------------------------------
DEMO_SEARCH_RESULTS: dict = {
    "where does aria first appear": [
        {
            "episode_number": 3,
            "chunk_text": (
                "Aria steps out of the shadows of the old library, her silver cloak catching "
                "the last rays of sunlight. She introduces herself to Marcus with a cautious smile, "
                "hinting that she has been watching him for weeks."
            ),
            "similarity": 0.97,
            "script_id": "ep-003",
        },
        {
            "episode_number": 5,
            "chunk_text": (
                "We learn through a brief flashback that Aria grew up in the northern provinces "
                "and trained under the old order of archivists before the purge."
            ),
            "similarity": 0.91,
            "script_id": "ep-005",
        },
        {
            "episode_number": 8,
            "chunk_text": (
                "Aria reveals the sigil on her wrist to the council, silencing every argument "
                "in the chamber and confirming her lineage beyond doubt."
            ),
            "similarity": 0.87,
            "script_id": "ep-008",
        },
    ],
    "what is the prophecy": [
        {
            "episode_number": 1,
            "chunk_text": (
                "Elder Soren recites the ancient verse: 'When two moons align and the river "
                "runs silver, the heir of the forgotten throne shall rise from exile.'"
            ),
            "similarity": 0.96,
            "script_id": "ep-001",
        },
        {
            "episode_number": 12,
            "chunk_text": (
                "The prophecy is revisited after Marcus discovers the second half of the tablet, "
                "revealing a warning about the cost the chosen one must pay."
            ),
            "similarity": 0.93,
            "script_id": "ep-012",
        },
        {
            "episode_number": 20,
            "chunk_text": (
                "Aria realises the prophecy was deliberately mistranslated by the council to "
                "conceal the true identity of the heir."
            ),
            "similarity": 0.88,
            "script_id": "ep-020",
        },
    ],
    "marcus betrayal": [
        {
            "episode_number": 18,
            "chunk_text": (
                "Marcus hands the encrypted key to Commander Draven in exchange for his "
                "sister's freedom, unaware that Draven has already ordered her execution."
            ),
            "similarity": 0.95,
            "script_id": "ep-018",
        },
        {
            "episode_number": 19,
            "chunk_text": (
                "Aria confronts Marcus in the rain outside the citadel. He cannot meet her eyes. "
                "The betrayal is complete, and the resistance is left without its cipher."
            ),
            "similarity": 0.92,
            "script_id": "ep-019",
        },
        {
            "episode_number": 22,
            "chunk_text": (
                "Marcus attempts to redeem himself by smuggling the resistance's manifest out of "
                "the capital, risking capture at every checkpoint."
            ),
            "similarity": 0.84,
            "script_id": "ep-022",
        },
    ],
    "final battle": [
        {
            "episode_number": 38,
            "chunk_text": (
                "The armies converge on the Ashfield plains at dawn. Aria leads the vanguard "
                "while Marcus secures the eastern flank, their uneasy alliance tested to its limit."
            ),
            "similarity": 0.98,
            "script_id": "ep-038",
        },
        {
            "episode_number": 37,
            "chunk_text": (
                "Preparations for the decisive assault are underway. Supply lines are cut, "
                "scouts report Draven has fortified the ridge with war-engines never seen before."
            ),
            "similarity": 0.90,
            "script_id": "ep-037",
        },
        {
            "episode_number": 36,
            "chunk_text": (
                "The resistance council votes to commit every remaining fighter to a single "
                "overwhelming strike rather than a prolonged siege."
            ),
            "similarity": 0.85,
            "script_id": "ep-036",
        },
    ],
}


def _chunk_text(text: str, size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> List[str]:
    words = text.split()
    chunks = []
    i = 0
    while i < len(words):
        chunk = " ".join(words[i : i + size])
        chunks.append(chunk)
        i += size - overlap
    return chunks


async def embed_script(
    project_id: str,
    script_id: str,
    episode_number: int,
    content: str,
    db: AsyncSession,
) -> None:
    """Chunk a script and upsert embeddings into pgvector."""
    # Remove existing embeddings for this script
    await db.execute(
        text("DELETE FROM script_embeddings WHERE script_id = :sid"),
        {"sid": script_id},
    )

    chunks = _chunk_text(content)
    if not chunks:
        return

    # Batch embed
    response = await client.embeddings.create(
        model=settings.OPENAI_EMBEDDING_MODEL,
        input=chunks,
    )

    rows = []
    for i, (chunk, emb_data) in enumerate(zip(chunks, response.data)):
        rows.append(
            ScriptEmbedding(
                id=str(uuid.uuid4()),
                project_id=project_id,
                script_id=script_id,
                episode_number=episode_number,
                chunk_index=i,
                chunk_text=chunk,
                embedding=emb_data.embedding,
            )
        )

    db.add_all(rows)
    await db.commit()


async def retrieve_relevant_chunks(
    project_id: str,
    query: str,
    top_k: int = 10,
    db: AsyncSession = None,
) -> List[Dict[str, Any]]:
    """Embed the query and return top-k most similar script chunks via pgvector."""
    emb_response = await client.embeddings.create(
        model=settings.OPENAI_EMBEDDING_MODEL,
        input=[query],
    )
    query_embedding = emb_response.data[0].embedding

    # pgvector cosine similarity search
    result = await db.execute(
        text("""
            SELECT id, script_id, episode_number, chunk_text,
                   1 - (embedding <=> CAST(:emb AS vector)) AS similarity
            FROM script_embeddings
            WHERE project_id = :pid
            ORDER BY embedding <=> CAST(:emb AS vector)
            LIMIT :k
        """),
        {
            "emb": str(query_embedding),
            "pid": project_id,
            "k": top_k,
        },
    )

    rows = result.fetchall()
    return [
        {
            "id": r.id,
            "script_id": r.script_id,
            "episode_number": r.episode_number,
            "chunk_text": r.chunk_text,
            "similarity": r.similarity,
        }
        for r in rows
    ]
