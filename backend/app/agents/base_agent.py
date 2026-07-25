"""
Base Creator Agent: shared logic for all 5 specialized agents.
Each agent uses RAG (Story Memory) + a specialized system prompt.
Streams responses via OpenAI streaming API.
"""
from abc import ABC, abstractmethod
from typing import AsyncIterator, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from openai import AsyncOpenAI

from app.core.config import settings
from app.services.rag_service import retrieve_relevant_chunks

client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)


class BaseCreatorAgent(ABC):
    """All Creator Agents inherit from this. Provides RAG + streaming."""

    def __init__(self, project_id: str, db: AsyncSession):
        self.project_id = project_id
        self.db = db

    @property
    @abstractmethod
    def system_prompt(self) -> str:
        """Each agent defines its own role and expertise."""
        ...

    async def stream_response(
        self,
        message: str,
        script_id: Optional[str] = None,
    ) -> AsyncIterator[str]:
        """
        1. Retrieve relevant story memory via RAG
        2. Build context-enriched prompt
        3. Stream GPT-4o response back token by token
        """
        context_chunks = await retrieve_relevant_chunks(
            project_id=self.project_id,
            query=message,
            top_k=8,
            db=self.db,
        )
        context_text = "\n\n".join(
            f"[Ep {c['episode_number']}]: {c['chunk_text']}" for c in context_chunks
        )

        user_content = message
        if context_text:
            user_content = (
                f"## Relevant Story Memory:\n{context_text}\n\n## Question:\n{message}"
            )

        stream = await client.chat.completions.create(
            model=settings.OPENAI_CHAT_MODEL,
            messages=[
                {"role": "system", "content": self.system_prompt},
                {"role": "user", "content": user_content},
            ],
            stream=True,
            temperature=0.7,
        )

        async for chunk in stream:
            delta = chunk.choices[0].delta.content
            if delta:
                yield delta
