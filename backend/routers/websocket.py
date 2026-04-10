"""
WebSocket Router
----------------
Provides real-time execution log streaming.

  WS /ws/executions/{execution_id}
     → streams step status updates every 2 seconds until completion

Frontend usage:
    const ws = new WebSocket(`ws://localhost:8000/ws/executions/${execId}?token=<jwt>`);
    ws.onmessage = (e) => console.log(JSON.parse(e.data));
"""

import asyncio
import json
import logging
from typing import Optional

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query

from database import get_supabase

logger = logging.getLogger(__name__)

router = APIRouter(tags=["WebSocket"])

TERMINAL_STATUSES = {"completed", "failed", "rolled_back"}
POLL_INTERVAL = 2  # seconds


@router.websocket("/ws/executions/{execution_id}")
async def execution_ws(
    websocket: WebSocket,
    execution_id: str,
    token: Optional[str] = Query(None),   # JWT passed as query param
):
    """
    Streams execution progress to the client.
    Sends a JSON message every POLL_INTERVAL seconds until terminal state.
    """
    await websocket.accept()
    db = get_supabase()

    # Optional: verify JWT here if needed
    # For now we just stream — add auth verification if required

    try:
        while True:
            # Fetch execution
            exec_res = (
                db.table("executions")
                .select("*")
                .eq("id", execution_id)
                .single()
                .execute()
            )
            if not exec_res.data:
                await websocket.send_text(
                    json.dumps({"error": "Execution not found"})
                )
                break

            execution = exec_res.data

            # Fetch steps
            steps = (
                db.table("execution_steps")
                .select("id, roadmap_step_id, status, logs, commit_hash, created_at")
                .eq("execution_id", execution_id)
                .order("created_at")
                .execute()
                .data
            )

            payload = {
                "execution_id": execution_id,
                "status": execution["status"],
                "started_at": execution["started_at"],
                "completed_at": execution.get("completed_at"),
                "steps": steps,
            }

            await websocket.send_text(json.dumps(payload, default=str))

            if execution["status"] in TERMINAL_STATUSES:
                break

            await asyncio.sleep(POLL_INTERVAL)

    except WebSocketDisconnect:
        logger.info("Client disconnected from execution WS: %s", execution_id)
    except Exception as exc:
        logger.error("WS error: %s", exc)
        try:
            await websocket.send_text(json.dumps({"error": str(exc)}))
        except Exception:
            pass
    finally:
        try:
            await websocket.close()
        except Exception:
            pass
