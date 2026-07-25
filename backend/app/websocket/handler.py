"""
WebSocket handler for real-time script collaboration.
Manages per-script rooms, broadcasts cursor positions and content deltas.
"""
import json
from typing import Dict, Set
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from app.core.security import decode_access_token

router = APIRouter()

# script_id -> set of connected WebSocket connections
_rooms: Dict[str, Set[WebSocket]] = {}


async def _broadcast(script_id: str, message: dict, exclude: WebSocket | None = None) -> None:
    """Send a message to all connections in a script room except the sender."""
    room = _rooms.get(script_id, set())
    dead = set()
    for ws in room:
        if ws is exclude:
            continue
        try:
            await ws.send_json(message)
        except Exception:
            dead.add(ws)
    _rooms[script_id] -= dead


@router.websocket("/ws/scripts/{script_id}")
async def script_collab_ws(
    websocket: WebSocket,
    script_id: str,
    token: str = Query(...),
):
    """
    WebSocket endpoint for real-time collaboration on a script.

    Message types (client -> server):
      cursor_move: {type, line, ch}
      content_update: {type, delta, version}

    Message types (server -> client):
      user_join: {type, userId, userName, color}
      user_leave: {type, userId}
      cursor_move: {type, userId, line, ch}
      content_update: {type, userId, delta, version}
    """
    # Authenticate
    try:
        user_id = decode_access_token(token)
    except Exception:
        await websocket.close(code=4001)
        return

    await websocket.accept()

    # Join room
    if script_id not in _rooms:
        _rooms[script_id] = set()
    _rooms[script_id].add(websocket)

    # Notify others
    await _broadcast(
        script_id,
        {"type": "user_join", "userId": user_id, "userName": user_id, "color": _color_for(user_id)},
        exclude=websocket,
    )

    try:
        while True:
            raw = await websocket.receive_text()
            event = json.loads(raw)
            event["userId"] = user_id  # Stamp with verified user ID
            await _broadcast(script_id, event, exclude=websocket)
    except WebSocketDisconnect:
        _rooms[script_id].discard(websocket)
        await _broadcast(
            script_id,
            {"type": "user_leave", "userId": user_id},
        )


def _color_for(user_id: str) -> str:
    """Deterministic color assignment per user."""
    colors = ["#f97316", "#8b5cf6", "#3b82f6", "#10b981", "#ec4899", "#f59e0b"]
    idx = sum(ord(c) for c in user_id) % len(colors)
    return colors[idx]
