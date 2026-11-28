from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration — every value can be overridden with an env var."""

    database_url: str = "postgresql+psycopg://bakery:bakery@db:5432/bakery"
    jwt_secret: str = "dev-secret-change-me"
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 60

    # Seeded the first time the API boots (change these in production!)
    admin_username: str = "admin"
    admin_password: str = "admin123"

    cors_origins: str = "http://localhost:5173,http://localhost:8080"

    # Uploaded product photos: stored as real files (not in Postgres) in a folder next to the
    # app code. In Docker this folder is bind-mounted to ./backend/media so files land in the repo.
    media_root: str = "media"
    media_url_path: str = "/media"
    max_upload_mb: int = 5

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
