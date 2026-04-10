"""
Hackathons Router
-----------------
  POST /api/hackathons       → create hackathon
  GET  /api/hackathons       → list all hackathons
  GET  /api/hackathons/{id}  → get hackathon + projects
"""

from fastapi import APIRouter, HTTPException, Header
from typing import Optional

from database import get_supabase
from models.schemas import HackathonCreate

router = APIRouter(prefix="/api/hackathons", tags=["Hackathons"])


@router.post("", status_code=201)
async def create_hackathon(
    payload: HackathonCreate,
    x_user_id: Optional[str] = Header(None),
):
    if not x_user_id:
        raise HTTPException(status_code=401, detail="X-User-Id required")
    db = get_supabase()
    row = {
        "name": payload.name,
        "description": payload.description,
        "organizer_id": x_user_id,
        "start_date": payload.start_date.isoformat() if payload.start_date else None,
        "end_date": payload.end_date.isoformat() if payload.end_date else None,
    }
    result = db.table("hackathons").insert(row).execute()
    return result.data[0]


@router.get("")
async def list_hackathons():
    db = get_supabase()
    return db.table("hackathons").select("*").order("created_at", desc=True).execute().data


@router.get("/{hackathon_id}")
async def get_hackathon(hackathon_id: str):
    db = get_supabase()
    hackathon = (
        db.table("hackathons").select("*").eq("id", hackathon_id).single().execute().data
    )
    if not hackathon:
        raise HTTPException(status_code=404, detail="Hackathon not found")
    projects = (
        db.table("projects").select("*").eq("hackathon_id", hackathon_id).execute().data
    )
    return {**hackathon, "projects": projects}
