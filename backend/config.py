import os
import dotenv
from pydantic_settings import BaseSettings
from functools import lru_cache

dotenv.load_dotenv()


class Settings(BaseSettings):
    # Supabase
    supabase_url: str = os.getenv("SUPABASE_URL") or ""
    supabase_service_key: str = os.getenv("SUPABASE_SERVICE_KEY") or ""

    # GitHub OAuth App
    github_client_id: str = os.getenv("GITHUB_CLIENT_ID") or ""
    github_client_secret: str = os.getenv("GITHUB_CLIENT_SECRET") or ""
    github_redirect_uri: str = os.getenv("GITHUB_REDIRECT_URI") or "http://localhost:8000/api/github/callback"

    # Anthropic
    anthropic_api_key: str = os.getenv("ANTHROPIC_API_KEY") or ""

    # Gemini API Key
    gemini_api_key: str = os.getenv("GEMINI_API_KEY") or ""

    # App
    secret_key: str = "change-me-in-production"
    debug: bool = False
    workspace_dir: str = "/tmp/atlas_workspaces"

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
