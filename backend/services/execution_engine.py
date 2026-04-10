"""
Execution Engine
----------------
Runs a roadmap step-by-step in a background task:
  1. Fetches each roadmap step in order
  2. Calls AI to generate code changes
  3. Writes files and commits
  4. Saves execution_step records to Supabase
  5. On failure: rolls back to pre-execution commit (optional)
"""

import asyncio
import logging
from datetime import datetime, timezone
from typing import Optional
from uuid import UUID

import git
from supabase import Client

from services import ai_service, github_service

logger = logging.getLogger(__name__)


# ── Internal helpers ──────────────────────────────────────────────────────────

def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _update_execution(db: Client, execution_id: str, **fields) -> None:
    db.table("executions").update(fields).eq("id", execution_id).execute()


def _update_step(db: Client, step_id: str, **fields) -> None:
    db.table("execution_steps").update(fields).eq("id", step_id).execute()


def _create_execution_step(
    db: Client,
    execution_id: str,
    roadmap_step_id: str,
) -> str:
    """Insert a new execution_step row and return its id."""
    row = {
        "execution_id": execution_id,
        "roadmap_step_id": roadmap_step_id,
        "status": "pending",
    }
    result = db.table("execution_steps").insert(row).execute()
    return result.data[0]["id"]


# ── Main runner ───────────────────────────────────────────────────────────────

async def run_execution(
    db: Client,
    execution_id: str,
    project_id: str,
    roadmap_id: str,
    github_token: str,
    rollback_on_failure: bool = True,
) -> None:
    """
    Entry point called as a background task.
    Drives the full execution flow for one roadmap.
    """
    # Capture the pre-execution commit so we can roll back if needed
    pre_execution_commit: Optional[str] = None
    try:
        pre_execution_commit = github_service.get_current_commit(project_id)
    except Exception:
        pass  # Workspace not yet cloned — will be caught below

    _update_execution(db, execution_id, status="running")

    # Load project metadata
    project = db.table("projects").select("*").eq("id", project_id).single().execute().data
    snapshot_row = (
        db.table("project_snapshots")
        .select("*")
        .eq("project_id", project_id)
        .order("created_at", desc=True)
        .limit(1)
        .execute()
        .data
    )
    if not snapshot_row:
        _update_execution(db, execution_id, status="failed", completed_at=_now())
        return

    snapshot = snapshot_row[0]
    structure_json = snapshot["structure_json"]

    # Load ordered roadmap steps
    roadmap_steps = (
        db.table("roadmap_steps")
        .select("*")
        .eq("roadmap_id", roadmap_id)
        .order("order_index")
        .execute()
        .data
    )

    # Determine the branch we'll push to
    branch_name = f"atlas/roadmap-{roadmap_id[:8]}"

    try:
        repo = git.Repo(str(github_service.workspace_path(project_id)))
        # Create/switch to atlas branch
        if branch_name not in [b.name for b in repo.branches]:
            repo.git.checkout("-b", branch_name)
        else:
            repo.git.checkout(branch_name)
    except Exception as exc:
        logger.error("Could not switch branch: %s", exc)
        _update_execution(db, execution_id, status="failed", completed_at=_now())
        return

    all_succeeded = True

    for step in roadmap_steps:
        roadmap_step_id = step["id"]
        exec_step_id = _create_execution_step(db, execution_id, roadmap_step_id)
        _update_step(db, exec_step_id, status="running")
        logs: list[str] = []

        try:
            logs.append(f"[START] {step['title']}")

            # --- gather relevant files ---
            files_to_read = step.get("files_to_change") or []
            file_contents: dict[str, str] = {}
            for rel_path in files_to_read:
                try:
                    file_contents[rel_path] = github_service.read_file_contents(
                        project_id, rel_path
                    )
                except FileNotFoundError:
                    logs.append(f"  [WARN] file not found: {rel_path}")

            logs.append(f"  Loaded {len(file_contents)} file(s) for context")

            # --- call AI ---
            logs.append("  Calling AI to generate implementation…")
            impl = await asyncio.to_thread(
                ai_service.generate_step_implementation,
                step_title=step["title"],
                step_description=step["description"],
                acceptance_criteria=step.get("acceptance_criteria") or [],
                structure_json=structure_json,
                file_contents=file_contents,
            )

            logs.append(f"  AI generated {len(impl['files'])} file change(s)")

            # --- apply file changes ---
            diff_lines: list[str] = []
            for file_change in impl["files"]:
                rel_path = file_change["path"]
                action = file_change.get("action", "modify")
                content = file_change.get("content", "")

                if action == "delete":
                    full = github_service.workspace_path(project_id) / rel_path
                    if full.exists():
                        full.unlink()
                    logs.append(f"  [DELETE] {rel_path}")
                else:
                    github_service.write_file(project_id, rel_path, content)
                    logs.append(f"  [{action.upper()}] {rel_path} — {file_change.get('reason', '')}")

                diff_lines.append(f"# {action}: {rel_path}\n{file_change.get('reason', '')}")

            diff_patch = "\n".join(diff_lines)

            # --- commit ---
            commit_msg = impl.get("commit_message") or f"atlas: {step['title']}"
            commit_hash = await asyncio.to_thread(
                github_service.commit_changes, project_id, commit_msg
            )
            logs.append(f"  Committed: {commit_hash[:10]}")

            # --- update roadmap step status ---
            db.table("roadmap_steps").update({"status": "completed"}).eq(
                "id", roadmap_step_id
            ).execute()

            _update_step(
                db,
                exec_step_id,
                status="completed",
                logs="\n".join(logs),
                diff_patch=diff_patch,
                commit_hash=commit_hash,
            )

        except Exception as exc:
            logs.append(f"  [ERROR] {exc}")
            logger.exception("Step %s failed", step["title"])
            _update_step(db, exec_step_id, status="failed", logs="\n".join(logs))
            all_succeeded = False

            if rollback_on_failure:
                await _rollback(db, execution_id, project_id, pre_execution_commit)
                return  # Stop execution

    # --- Push branch & open PR ---
    if all_succeeded:
        try:
            await asyncio.to_thread(
                github_service.push_branch, project_id, branch_name, github_token
            )
            repo_name = project["repo_name"]
            base_branch = project["default_branch"]
            pr_data = await asyncio.to_thread(
                github_service.create_pull_request,
                repo_full_name=repo_name,
                github_token=github_token,
                head_branch=branch_name,
                base_branch=base_branch,
                title="Atlas: Production-readiness refactor",
                body=(
                    "This PR was automatically generated by **Atlas Deployments**.\n\n"
                    "It applies a series of production-readiness improvements as defined "
                    "in your project roadmap."
                ),
            )
            _update_execution(
                db,
                execution_id,
                status="completed",
                completed_at=_now(),
                # Store PR URL in a meta field if you add one; for now just log it
            )
            logger.info("PR created: %s", pr_data.get("html_url"))
        except Exception as exc:
            logger.error("Push/PR failed: %s", exc)
            _update_execution(db, execution_id, status="completed", completed_at=_now())
    else:
        _update_execution(db, execution_id, status="failed", completed_at=_now())


async def _rollback(
    db: Client,
    execution_id: str,
    project_id: str,
    target_commit: Optional[str],
) -> None:
    """Hard-reset the workspace to the pre-execution commit."""
    logger.info("Rolling back execution %s to %s", execution_id, target_commit)
    if not target_commit:
        return
    try:
        repo = git.Repo(str(github_service.workspace_path(project_id)))
        repo.git.reset("--hard", target_commit)
        logger.info("Rollback successful")
    except Exception as exc:
        logger.error("Rollback failed: %s", exc)
    finally:
        _update_execution(db, execution_id, status="rolled_back", completed_at=_now())
