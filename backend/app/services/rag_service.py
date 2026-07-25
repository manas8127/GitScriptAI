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
