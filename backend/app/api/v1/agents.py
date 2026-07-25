from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.ai import AgentChatRequest, AgentResponse
from app.agents.director_agent import DirectorAgent
from app.agents.editor_agent import EditorAgent
from app.agents.producer_agent import ProducerAgent
from app.agents.marketing_agent import MarketingAgent
from app.agents.localization_agent import LocalizationAgent

AGENT_MAP = {
    "director": DirectorAgent,
    "editor": EditorAgent,
    "producer": ProducerAgent,
    "marketing": MarketingAgent,
    "localization": LocalizationAgent,
}

router = APIRouter()


@router.post("/{agent_type}/chat")
async def agent_chat(
    project_id: str,
    agent_type: str,
    payload: AgentChatRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Stream a response from the specified Creator Agent.
    Uses SSE / chunked transfer encoding for live streaming to the frontend.
    """
    agent_cls = AGENT_MAP.get(agent_type)
    if not agent_cls:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail=f"Unknown agent type: {agent_type}")

    agent = agent_cls(project_id=project_id, db=db)

    async def stream():
        async for chunk in agent.stream_response(
            message=payload.message,
            script_id=payload.script_id,
        ):
            yield chunk

    return StreamingResponse(stream(), media_type="text/plain")
