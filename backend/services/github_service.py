"""
GitHub Service
--------------
Handles all GitHub interactions:
  • OAuth token exchange
  • Repo cloning (via GitPython)
  • Commit creation
  • Pull-request creation (via PyGitHub)
"""

import os
import shutil
import httpx
from pathlib import Path
from typing import Optional

import git  # GitPython
#from routers.github import Github, GithubException
from github import Github, GithubException


from config import get_settings

settings = get_settings()


# ── OAuth ─────────────────────────────────────────────────────────────────────

async def exchange_code_for_token(code: str) -> dict:
    """Exchange a GitHub OAuth code for an access token."""
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            "https://github.com/login/oauth/access_token",
            json={
                "client_id": settings.github_client_id,
                "client_secret": settings.github_client_secret,
                "code": code,
                "redirect_uri": settings.github_redirect_uri,
            },
            headers={"Accept": "application/json"},
        )
        resp.raise_for_status()
        data = resp.json()

    if "error" in data:
        raise ValueError(f"GitHub OAuth error: {data['error_description']}")

    return data  # {access_token, token_type, scope}


async def get_github_user(access_token: str) -> dict:
    """Fetch authenticated GitHub user profile."""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://api.github.com/user",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/vnd.github+json",
            },
        )
        resp.raise_for_status()
        return resp.json()


# ── Repo cloning ──────────────────────────────────────────────────────────────

def workspace_path(project_id: str) -> Path:
    base = Path(settings.workspace_dir)
    base.mkdir(parents=True, exist_ok=True)
    return base / project_id


def clone_repo(repo_url: str, project_id: str, github_token: Optional[str] = None) -> Path:
    """
    Clone a GitHub repository into a local workspace.
    Injects the token into the URL for private repos.
    Returns the local path.
    """
    dest = workspace_path(project_id)

    if dest.exists():
        shutil.rmtree(dest)

    # Inject token for authenticated cloning
    clone_url = repo_url
    if github_token and "github.com" in repo_url:
        clone_url = repo_url.replace(
            "https://github.com", f"https://x-access-token:{github_token}@github.com"
        )

    git.Repo.clone_from(clone_url, str(dest))
    return dest


def get_current_commit(project_id: str) -> str:
    """Return the HEAD commit hash of the cloned repo."""
    repo = git.Repo(str(workspace_path(project_id)))
    return repo.head.commit.hexsha


def get_default_branch(project_id: str) -> str:
    repo = git.Repo(str(workspace_path(project_id)))
    return repo.active_branch.name


# ── Repo structure ─────────────────────────────────────────────────────────────

def build_structure_json(project_id: str, max_depth: int = 4) -> dict:
    """
    Walk the local repo and return a nested dict representing its structure.
    Binary files / common noise dirs are skipped.
    """
    root = workspace_path(project_id)
    SKIP_DIRS = {".git", "node_modules", "__pycache__", ".venv", "venv", "dist", "build", ".next"}
    SKIP_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".ico", ".svg", ".woff", ".ttf", ".eot", ".lock"}

    def walk(path: Path, depth: int) -> dict | None:
        if depth > max_depth:
            return None
        if path.name in SKIP_DIRS:
            return None
        if path.is_file():
            if path.suffix.lower() in SKIP_EXTS:
                return None
            try:
                size = path.stat().st_size
                return {"type": "file", "size": size}
            except OSError:
                return None
        if path.is_dir():
            children = {}
            for child in sorted(path.iterdir()):
                result = walk(child, depth + 1)
                if result is not None:
                    children[child.name] = result
            return {"type": "dir", "children": children}
        return None

    return walk(root, 0) or {}


def read_file_contents(project_id: str, relative_path: str) -> str:
    """Read a file from the workspace (used by AI service for context)."""
    full_path = workspace_path(project_id) / relative_path
    return full_path.read_text(errors="replace")


# ── Diff / patch ──────────────────────────────────────────────────────────────

def apply_patch(project_id: str, patch: str) -> None:
    """Apply a unified diff patch to the working tree."""
    repo = git.Repo(str(workspace_path(project_id)))
    repo.git.apply("--", input=patch)


def write_file(project_id: str, relative_path: str, content: str) -> None:
    """Write/overwrite a file in the workspace."""
    full_path = workspace_path(project_id) / relative_path
    full_path.parent.mkdir(parents=True, exist_ok=True)
    full_path.write_text(content)


# ── Commits ───────────────────────────────────────────────────────────────────

def commit_changes(
    project_id: str,
    message: str,
    author_name: str = "Atlas Bot",
    author_email: str = "atlas@example.com",
) -> str:
    """Stage all changes and create a commit. Returns commit hash."""
    repo = git.Repo(str(workspace_path(project_id)))
    repo.git.add(A=True)

    if not repo.index.diff("HEAD") and not repo.untracked_files:
        # Nothing to commit
        return repo.head.commit.hexsha

    actor = git.Actor(author_name, author_email)
    commit = repo.index.commit(message, author=actor, committer=actor)
    return commit.hexsha


def push_branch(project_id: str, branch_name: str, github_token: str) -> None:
    """Push a branch to the remote origin."""
    repo = git.Repo(str(workspace_path(project_id)))

    # Ensure branch exists locally
    if branch_name not in [b.name for b in repo.branches]:
        repo.git.checkout("-b", branch_name)
    else:
        repo.git.checkout(branch_name)

    # Re-set remote URL with token
    origin = repo.remote("origin")
    old_url = origin.url
    authed_url = old_url.replace(
        "https://github.com", f"https://x-access-token:{github_token}@github.com"
    )
    origin.set_url(authed_url)
    origin.push(refspec=f"{branch_name}:{branch_name}")


# ── Pull Requests ─────────────────────────────────────────────────────────────

def create_pull_request(
    repo_full_name: str,
    github_token: str,
    head_branch: str,
    base_branch: str,
    title: str,
    body: str,
) -> dict:
    """
    Create a GitHub PR via PyGitHub.
    repo_full_name: e.g. "octocat/hello-world"
    Returns the PR dict with {number, html_url, state}.
    """
    gh = Github(github_token)
    try:
        repo = gh.get_repo(repo_full_name)
        pr = repo.create_pull(
            title=title,
            body=body,
            head=head_branch,
            base=base_branch,
        )
        return {"number": pr.number, "html_url": pr.html_url, "state": pr.state}
    except GithubException as e:
        raise RuntimeError(f"Failed to create PR: {e.data}") from e
