from pathlib import Path
from typing import List, Union
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env", "backend/.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Application Profile
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    HOST: str = "127.0.0.1"
    PORT: int = 8000

    # CORS
    CORS_ORIGINS: Union[str, List[str]] = "http://localhost:5173,http://127.0.0.1:5173"

    @property
    def cors_origin_list(self) -> List[str]:
        if isinstance(self.CORS_ORIGINS, list):
            return self.CORS_ORIGINS
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://msk_user:msk_password@localhost:5432/msk_xai_db"

    # Security & Tokens
    JWT_SECRET_KEY: str = "dev_insecure_secret_key_change_in_production_min_32_bytes_long!"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REMEMBER_ME_EXPIRE_MINUTES: int = 1440

    # Rate Limiting
    AUTH_RATE_LIMIT: str = "5/minute"

    # Development Persona Seeding
    SEED_DEMO_USERS: bool = True
    DEMO_CLINICIAN_PASSWORD: str = "clinician2026"
    DEMO_RESIDENT_PASSWORD: str = "resident2026"
    DEMO_REVIEWER_PASSWORD: str = "reviewer2026"

    # Private Medical Storage
    STORAGE_DIR: Path = Path("backend/storage/radiographs")
    MAX_FILE_SIZE_BYTES: int = 26_214_400  # 25 MB

    @field_validator("JWT_SECRET_KEY")
    @classmethod
    def validate_jwt_secret(cls, v: str, info) -> str:
        env = info.data.get("ENVIRONMENT", "development")
        if env == "production" and (len(v) < 32 or "dev_insecure" in v):
            raise ValueError(
                "In production, JWT_SECRET_KEY must be a cryptographically secure string of at least 32 characters."
            )
        return v

    @field_validator("STORAGE_DIR")
    @classmethod
    def resolve_storage_dir(cls, v: Union[str, Path]) -> Path:
        path = Path(v).resolve()
        path.mkdir(parents=True, exist_ok=True)
        return path


settings = Settings()
