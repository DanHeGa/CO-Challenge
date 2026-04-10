from pydantic import BaseModel, HttpUrl
from typing import Any, Optional
from uuid import UUID
from datetime import datetime


# ── Projects ────────────────────────────────────────────────────────────────

class ProjectCreate(BaseModel):
    repo_url: str
    hackathon_id: Optional[UUID] = None


class ProjectOut(BaseModel):
    id: UUID
    user_id: UUID
    hackathon_id: Optional[UUID]
    repo_url: str
    repo_name: str
    default_branch: str
    created_at: datetime


# ── Snapshots ────────────────────────────────────────────────────────────────

class SnapshotOut(BaseModel):
    id: UUID
    project_id: UUID
    commit_hash: str
    structure_json: dict[str, Any]
    summary: str
    created_at: datetime


# ── AI Analysis ──────────────────────────────────────────────────────────────

class AIAnalysisOut(BaseModel):
    id: UUID
    project_id: UUID
    snapshot_id: UUID
    analysis_type: str
    content: dict[str, Any]
    created_at: datetime


# ── Roadmaps ─────────────────────────────────────────────────────────────────

class RoadmapStepOut(BaseModel):
    id: UUID
    roadmap_id: UUID
    title: str
    description: str
    order_index: int
    status: str
    estimated_complexity: int
    created_at: datetime


class RoadmapOut(BaseModel):
    id: UUID
    project_id: UUID
    analysis_id: UUID
    title: str
    description: str
    status: str
    steps: list[RoadmapStepOut] = []
    created_at: datetime


# ── Executions ────────────────────────────────────────────────────────────────

class ExecutionStepOut(BaseModel):
    id: UUID
    execution_id: UUID
    roadmap_step_id: UUID
    status: str
    logs: Optional[str]
    diff_patch: Optional[str]
    commit_hash: Optional[str]
    created_at: datetime


class ExecutionOut(BaseModel):
    id: UUID
    project_id: UUID
    roadmap_id: UUID
    status: str
    started_at: datetime
    completed_at: Optional[datetime]
    steps: list[ExecutionStepOut] = []


class ExecutionCreate(BaseModel):
    roadmap_id: UUID


# ── GitHub OAuth ──────────────────────────────────────────────────────────────

class GitHubCallbackPayload(BaseModel):
    code: str
    state: Optional[str] = None


class GitHubTokenOut(BaseModel):
    access_token: str
    token_type: str
    scope: str


# ── Hackathons ────────────────────────────────────────────────────────────────

class HackathonCreate(BaseModel):
    name: str
    description: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class HackathonOut(BaseModel):
    id: UUID
    name: str
    description: Optional[str]
    organizer_id: UUID
    start_date: Optional[datetime]
    end_date: Optional[datetime]
    created_at: datetime
