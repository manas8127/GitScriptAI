from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # App
    APP_ENV: str = "development"
    SECRET_KEY: str = "change-me-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/gitscript"

    # Redis (optional)
    REDIS_URL: str = "redis://localhost:6379"

    # OpenAI — latest models
    OPENAI_API_KEY: str = ""
    OPENAI_EMBEDDING_MODEL: str = "text-embedding-3-small"
    OPENAI_CHAT_MODEL: str = "gpt-5.6-terra"       # best reasoning, rich output
    OPENAI_FAST_MODEL: str = "gpt-5.6-sol"          # fastest, lightweight tasks
    OPENAI_MINI_MODEL: str = "gpt-5.6-luna"         # balanced speed/quality
    OPENAI_TTS_MODEL: str = "gpt-4o-mini-tts"       # newest TTS, better quality
    OPENAI_IMAGE_MODEL: str = "gpt-image-2"         # state-of-the-art image generation
    OPENAI_VIDEO_MODEL: str = "sora-2"              # video (requires separate access)

    # Demo
    DEMO_MODE: bool = True
    ASSETS_DIR: str = "./public/demo-assets"

    # Databricks
    DATABRICKS_HOST: str = ""
    DATABRICKS_TOKEN: str = ""
    DATABRICKS_CATALOG: str = "gitscript"
    DATABRICKS_SCHEMA: str = "main"

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:3001"]

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
