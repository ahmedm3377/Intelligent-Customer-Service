import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Database Settings
    DATABASE_URL: str = "postgresql://postgres:root@localhost:5432/shopease_project_db"

    # JWT Settings
    SECRET_KEY: str = "123456"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # AI Settings
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    QWEN3_OMNI_API_KEY: str = os.getenv("QWEN3_OMNI_API_KEY", "dummy_key")
    LANGSMITH_API_KEY: str = os.getenv("LANGSMITH_API_KEY", "dummy_key")
    
    # LLM Model Settings
    LLM_MODEL: str = os.getenv("LLM_MODEL", "gpt-3.5-turbo")  # or "gpt-4", "gpt-4-turbo"
    LLM_TEMPERATURE: float = float(os.getenv("LLM_TEMPERATURE", "0.7"))
    LLM_MAX_TOKENS: int = int(os.getenv("LLM_MAX_TOKENS", "1000"))

    class Config:
        env_file = ".env"
        # Ensure environment variables override defaults

settings = Settings()