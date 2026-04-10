"""
Auth Middleware
---------------
Verifies Supabase JWT tokens and injects user_id into requests.

Usage in routers:
    from app.middleware.auth import get_current_user
    
    @router.get("/something")
    async def handler(user: dict = Depends(get_current_user)):
        user_id = user["sub"]
"""

import logging
from typing import Optional

import httpx
from fastapi import Depends, HTTPException, Security, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

bearer_scheme = HTTPBearer(auto_error=False)


async def _verify_supabase_jwt(token: str) -> dict:
    """
    Validate a Supabase JWT by calling the Supabase auth API.
    Returns the user payload on success.
    """
    url = f"{settings.supabase_url}/auth/v1/user"
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            url,
            headers={
                "Authorization": f"Bearer {token}",
                "apikey": settings.supabase_service_key,
            },
        )
    if resp.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )
    data = resp.json()
    return {
        "sub": data["id"],
        "email": data.get("email"),
        "role": data.get("role", "authenticated"),
    }


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Security(bearer_scheme),
) -> dict:
    """FastAPI dependency — extracts and validates the Bearer JWT."""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header missing",
        )
    return await _verify_supabase_jwt(credentials.credentials)


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Security(bearer_scheme),
) -> Optional[dict]:
    """Same as get_current_user but returns None instead of raising for public endpoints."""
    if not credentials:
        return None
    try:
        return await _verify_supabase_jwt(credentials.credentials)
    except HTTPException:
        return None
