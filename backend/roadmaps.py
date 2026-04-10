"""
Roadmaps Router
---------------
  GET  /api/roadmaps/{id}              → get roadmap + steps
  GET  /api/roadmaps/{id}/steps        → list steps
  PATCH /api/roadmaps/{id}/steps/{sid} → update step (e.g. skip)
  GET  /api/projects/{pid}/roadmaps    → all roadmaps for a project
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional

from app.database import get_supabase
from app.middleware.auth import get_current_user

router = APIRouter(tags=["Roadmaps"])


class StepPatch(BaseModel):
    status: Optional[str] = None          # pending | skipped
    title: Optional[str] = None
    description: Optional[str] = None
    estimated_complexity: Optional[int] = None


# ── Per-project roadmap list ───────────────────────────────────────────────────

@router.get("/api/projects/{project_id}/roadmaps")
async def list_project_roadmaps(
    project_id: str,
    user: dict = Depends(get_current_user),
):
    db = get_supabase()
    roadmaps = (
        db.table("roadmaps")
        .select("*")
        .eq("project_id", project_id)
        .order("created_at", desc=True)
        .execute()
        .data
    )
    # Attach step count to each roadmap
    result = []
    for r in roadmaps:
        steps = (
            db.table("roadmap_steps")
            .select("id, status, order_index")
            .eq("roadmap_id", r["id"])
            .order("order_index")
            .execute()
            .data
        )
        result.append({**r, "step_count": len(steps), "steps_preview": steps})
    return result


# ── Single roadmap ─────────────────────────────────────────────────────────────

@router.get("/api/roadmaps/{roadmap_id}")
async def get_roadmap(
    roadmap_id: str,
    user: dict = Depends(get_current_user),
):
    db = get_supabase()
    roadmap = (
        db.table("roadmaps").select("*").eq("id", roadmap_id).single().execute().data
    )
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")

    steps = (
        db.table("roadmap_steps")
        .select("*")
        .eq("roadmap_id", roadmap_id)
        .order("order_index")
        .execute()
        .data
    )
    return {**roadmap, "steps": steps}


# ── Steps list ────────────────────────────────────────────────────────────────

@router.get("/api/roadmaps/{roadmap_id}/steps")
async def list_roadmap_steps(
    roadmap_id: str,
    user: dict = Depends(get_current_user),
):
    db = get_supabase()
    return (
        db.table("roadmap_steps")
        .select("*")
        .eq("roadmap_id", roadmap_id)
        .order("order_index")
        .execute()
        .data
    )


# ── Patch a step ──────────────────────────────────────────────────────────────

@router.patch("/api/roadmaps/{roadmap_id}/steps/{step_id}")
async def patch_roadmap_step(
    roadmap_id: str,
    step_id: str,
    payload: StepPatch,
    user: dict = Depends(get_current_user),
):
    db = get_supabase()

    # Verify step belongs to this roadmap
    existing = (
        db.table("roadmap_steps")
        .select("id, status")
        .eq("id", step_id)
        .eq("roadmap_id", roadmap_id)
        .single()
        .execute()
        .data
    )
    if not existing:
        raise HTTPException(status_code=404, detail="Step not found")

    updates = payload.model_dump(exclude_none=True)
    if not updates:
        return existing

    # Disallow modifying a completed step
    if existing["status"] == "completed":
        raise HTTPException(
            status_code=400, detail="Cannot modify a completed step"
        )

    result = (
        db.table("roadmap_steps")
        .update(updates)
        .eq("id", step_id)
        .execute()
    )
    return result.data[0]
