"""
GitHub Router
-------------
  GET  /api/github/authorize   → redirect URL for OAuth
  POST /api/github/callback    → exchange code for token
  GET  /api/github/repos       → list user repos
"""

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import RedirectResponse
import httpx

from config import get_settings
from services import github_service
from models.schemas import GitHubCallbackPayload

settings = get_settings()
router = APIRouter(prefix="/api/github", tags=["GitHub"])


@router.get("/authorize")
async def github_authorize():
    """Return the GitHub OAuth authorization URL."""
    url = (
        "https://github.com/login/oauth/authorize"
        f"?client_id={settings.github_client_id}"
        f"&redirect_uri={settings.github_redirect_uri}"
        "&scope=repo,user:email"
    )
    return {"auth_url": url}


@router.post("/callback")
async def github_callback(payload: GitHubCallbackPayload):
    """Exchange an OAuth code for an access token + user profile."""
    try:
        token_data = await github_service.exchange_code_for_token(payload.code)
        user = await github_service.get_github_user(token_data["access_token"])
        return {
            "access_token": token_data["access_token"],
            "token_type": token_data.get("token_type", "bearer"),
            "scope": token_data.get("scope", ""),
            "github_user": {
                "login": user["login"],
                "name": user.get("name"),
                "avatar_url": user.get("avatar_url"),
                "email": user.get("email"),
            },
        }
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("/repos")
async def list_repos(access_token: str = Query(...)):
    """List repos accessible to the authenticated GitHub user."""
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                "https://api.github.com/user/repos",
                headers={
                    "Authorization": f"Bearer {access_token}",
                    "Accept": "application/vnd.github+json",
                },
                params={"sort": "updated", "per_page": 50},
            )
            resp.raise_for_status()
            repos = resp.json()
        return [
            {
                "id": r["id"],
                "full_name": r["full_name"],
                "html_url": r["html_url"],
                "description": r.get("description"),
                "default_branch": r["default_branch"],
                "private": r["private"],
                "updated_at": r["updated_at"],
            }
            for r in repos
        ]
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))
