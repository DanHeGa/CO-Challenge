"""
Projects Router
---------------
  POST /api/projects                    → create project (clone + snapshot)
  GET  /api/projects                    → list user's projects
  GET  /api/projects/{id}               → get project detail
  GET  /api/projects/{id}/snapshot      → latest snapshot
  POST /api/projects/{id}/analyse       → run AI analysis
  POST /api/projects/{id}/roadmap       → generate roadmap from analysis
"""

import asyncio
import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Header, BackgroundTasks

from database import get_supabase
from middleware.auth import get_current_user
from models.schemas import ProjectCreate
from services import ai_service, github_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/projects", tags=["Projects"])


@router.post("", status_code=201)
async def create_project(
    payload: ProjectCreate,
    background_tasks: BackgroundTasks,
    x_github_token: Optional[str] = Header(None),
    user: dict = Depends(get_current_user),
):
    user_id = user["sub"]
    db = get_supabase()

    repo_url = payload.repo_url.rstrip("/")
    repo_name = "/".join(repo_url.split("/")[-2:]).replace(".git", "")

    project_data: dict = {
        "user_id": user_id,
        "repo_url": repo_url,
        "repo_name": repo_name,
        "default_branch": "main",
    }
    if payload.hackathon_id:
        project_data["hackathon_id"] = str(payload.hackathon_id)

    result = db.table("projects").insert(project_data).execute()
    project = result.data[0]
    project_id = project["id"]

    background_tasks.add_task(
        _clone_and_snapshot, project_id, repo_url, x_github_token, db
    )
    return project


async def _clone_and_snapshot(project_id, repo_url, github_token, db):
    try:
        await asyncio.to_thread(github_service.clone_repo, repo_url, project_id, github_token)
        default_branch = await asyncio.to_thread(github_service.get_default_branch, project_id)
        commit_hash = await asyncio.to_thread(github_service.get_current_commit, project_id)
        db.table("projects").update({"default_branch": default_branch}).eq("id", project_id).execute()
        structure_json = await asyncio.to_thread(github_service.build_structure_json, project_id)
        readme_content = ""
        for name in ("README.md", "readme.md", "README.txt"):
            try:
                readme_content = await asyncio.to_thread(github_service.read_file_contents, project_id, name)
                break
            except FileNotFoundError:
                pass
        summary = await asyncio.to_thread(ai_service.summarise_repository, structure_json, readme_content)
        db.table("project_snapshots").insert({
            "project_id": project_id,
            "commit_hash": commit_hash,
            "structure_json": structure_json,
            "summary": summary,
        }).execute()
        logger.info("Snapshot complete for project %s", project_id)
    except Exception as exc:
        logger.error("Snapshot failed for %s: %s", project_id, exc, exc_info=True)


@router.get("")
async def list_projects(user: dict = Depends(get_current_user)):
    db = get_supabase()
    return db.table("projects").select("*").eq("user_id", user["sub"]).order("created_at", desc=True).execute().data


@router.get("/{project_id}")
async def get_project(project_id: str, user: dict = Depends(get_current_user)):
    db = get_supabase()
    project = db.table("projects").select("*").eq("id", project_id).single().execute().data
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project["user_id"] != user["sub"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    return project


@router.get("/{project_id}/snapshot")
async def get_snapshot(project_id: str, user: dict = Depends(get_current_user)):
    db = get_supabase()
    result = db.table("project_snapshots").select("*").eq("project_id", project_id).order("created_at", desc=True).limit(1).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="No snapshot yet — clone may still be in progress")
    return result.data[0]


@router.post("/{project_id}/analyse", status_code=201)
async def analyse_project(project_id: str, user: dict = Depends(get_current_user)):
    db = get_supabase()
    snapshot_res = db.table("project_snapshots").select("*").eq("project_id", project_id).order("created_at", desc=True).limit(1).execute()
    if not snapshot_res.data:
        raise HTTPException(status_code=404, detail="No snapshot found")
    snapshot = snapshot_res.data[0]
    analysis_content = await asyncio.to_thread(ai_service.analyse_repository, snapshot["structure_json"], snapshot["summary"])
    result = db.table("ai_analyses").insert({
        "project_id": project_id,
        "snapshot_id": snapshot["id"],
        "analysis_type": "full",
        "content": analysis_content,
    }).execute()
    return result.data[0]


@router.post("/{project_id}/roadmap", status_code=201)
async def generate_roadmap(project_id: str, user: dict = Depends(get_current_user)):
    db = get_supabase()
    analysis_res = db.table("ai_analyses").select("*").eq("project_id", project_id).order("created_at", desc=True).limit(1).execute()
    if not analysis_res.data:
        raise HTTPException(status_code=404, detail="No analysis — call /analyse first")
    analysis = analysis_res.data[0]
    snapshot_res = db.table("project_snapshots").select("summary").eq("id", analysis["snapshot_id"]).single().execute()
    project_summary = snapshot_res.data["summary"] if snapshot_res.data else ""
    roadmap_data = await asyncio.to_thread(ai_service.generate_roadmap, analysis["content"], project_summary)
    roadmap_row = db.table("roadmaps").insert({
        "project_id": project_id,
        "analysis_id": analysis["id"],
        "title": roadmap_data["title"],
        "description": roadmap_data["description"],
        "status": "pending",
    }).execute().data[0]
    roadmap_id = roadmap_row["id"]
    steps_payload = [
        {
            "roadmap_id": roadmap_id,
            "title": s["title"],
            "description": s["description"],
            "order_index": s["order_index"],
            "status": "pending",
            "estimated_complexity": s.get("estimated_complexity", 1),
        }
        for s in roadmap_data.get("steps", [])
    ]
    if steps_payload:
        db.table("roadmap_steps").insert(steps_payload).execute()
    steps = db.table("roadmap_steps").select("*").eq("roadmap_id", roadmap_id).order("order_index").execute().data
    return {**roadmap_row, "steps": steps}
