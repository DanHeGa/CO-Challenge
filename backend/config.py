from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # Supabase
    supabase_url: str
    supabase_service_key: str

    # GitHub OAuth App
    github_client_id: str
    github_client_secret: str
    github_redirect_uri: str = "http://localhost:8000/api/github/callback"

    # Google Gemini
    gemini_api_key: str

    # App
    secret_key: str = "change-me-in-production"
    debug: bool = False
    workspace_dir: str = "/tmp/atlas_workspaces"

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()