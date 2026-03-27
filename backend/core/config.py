"""
AI DD Platform — Core Configuration
All secrets via environment variables. Zero hardcoded keys.
"""
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    APP_NAME: str = "AI DD Platform"
    DEBUG: bool = True

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://aidd:aidd_dev@localhost:5432/aidd"
    DATABASE_URL_SYNC: str = "postgresql://aidd:aidd_dev@localhost:5432/aidd"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # JWT
    JWT_SECRET: str = "change-me-in-production-please"
    JWT_ALGO: str = "HS256"
    JWT_EXPIRE_MIN: int = 480  # 8 hours

    # Groq (free tier — Llama 3.3 70B)
    GROQ_API_KEY: str = ""
    LLM_MODEL: str = "llama-3.3-70b-versatile"

    # Pinecone
    PINECONE_API_KEY: str = ""
    PINECONE_INDEX: str = "aidd-docs"
    PINECONE_CLOUD: str = "aws"
    PINECONE_REGION: str = "us-east-1"

    # Embedding (use free sentence-transformers locally)
    EMBEDDING_MODEL: str = "all-MiniLM-L6-v2"
    EMBEDDING_DIM: int = 384

    # Upload
    UPLOAD_DIR: str = "./uploads"
    MAX_FILE_MB: int = 100

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
