"""
Executions Router
-----------------
  POST /api/executions          → start execution
  GET  /api/executions/{id}     → get execution + steps
  GET  /api/executions/{id}/steps
  POST /api/executions/{id}/cancel  → request cancellation
"""

from fastapi import APIRouter, Depends, HTTPException, Header
from typing import Optional

from database import get_supabase
from middleware.auth import get_current_user
from models.schemas import ExecutionCreate
from services import execution_engine
from fastapi import BackgroundTasks

router = APIRouter(prefix="/api/executions", tags=["Executions"])


@router.post("", status_code=201)
async def start_execution(
    payload: ExecutionCreate,
    background_tasks: BackgroundTasks,
    x_github_token: Optional[str] = Header(None),
    user: dict = Depends(get_current_user),
):
    if not x_github_token:
        raise HTTPException(status_code=400, detail="X-Github-Token header required")

    db = get_supabase()

    roadmap = db.table("roadmaps").select("*, projects(user_id)").eq("id", str(payload.roadmap_id)).single().execute().data
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")

    # Ownership check
    project = roadmap.get("projects") or {}
    if project.get("user_id") != user["sub"]:
        raise HTTPException(status_code=403, detail="Forbidden")

    project_id = roadmap["project_id"]

    execution = db.table("executions").insert({
        "project_id": project_id,
        "roadmap_id": str(payload.roadmap_id),
        "status": "pending",
    }).execute().data[0]

    db.table("roadmaps").update({"status": "executing"}).eq("id", str(payload.roadmap_id)).execute()

    background_tasks.add_task(
        execution_engine.run_execution,
        db=db,
        execution_id=execution["id"],
        project_id=project_id,
        roadmap_id=str(payload.roadmap_id),
        github_token=x_github_token,
        rollback_on_failure=True,
    )

    return execution


@router.get("/{execution_id}")
async def get_execution(execution_id: str, user: dict = Depends(get_current_user)):
    db = get_supabase()
    execution = db.table("executions").select("*").eq("id", execution_id).single().execute().data
    if not execution:
        raise HTTPException(status_code=404, detail="Execution not found")
    steps = db.table("execution_steps").select("*").eq("execution_id", execution_id).order("created_at").execute().data
    return {**execution, "steps": steps}


@router.get("/{execution_id}/steps")
async def get_steps(execution_id: str, user: dict = Depends(get_current_user)):
    db = get_supabase()
    return db.table("execution_steps").select("*").eq("execution_id", execution_id).order("created_at").execute().data


@router.post("/{execution_id}/cancel")
async def cancel_execution(execution_id: str, user: dict = Depends(get_current_user)):
    """
    Mark execution as cancellation-requested.
    The engine checks this flag between steps.
    """
    db = get_supabase()
    execution = db.table("executions").select("status").eq("id", execution_id).single().execute().data
    if not execution:
        raise HTTPException(status_code=404, detail="Execution not found")
    if execution["status"] not in ("pending", "running"):
        raise HTTPException(status_code=400, detail=f"Cannot cancel — status is '{execution['status']}'")
    db.table("executions").update({"status": "cancellation_requested"}).eq("id", execution_id).execute()
    return {"detail": "Cancellation requested"}
