import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()  # reads backend/.env

BASE_DIR = Path(__file__).resolve().parents[2]  # the backend folder


@dataclass(frozen=True)
class Settings:
    secret_key: str
    database_url: str
    access_token_minutes: int
    cookie_secure: bool
    employee_email_domain: str
    frontend_origin: str
    openai_api_key: str | None
    embedding_model: str
    chat_model: str
    chroma_path: Path
    data_dir: Path


def _load() -> Settings:
    key = os.getenv("SECRET_KEY")
    if not key:
        raise RuntimeError("SECRET_KEY is not set. Add it to backend/.env")
    return Settings(
        secret_key=key,
        database_url=os.getenv("DATABASE_URL", "sqlite:///./martha.db"),
        access_token_minutes=int(os.getenv("ACCESS_TOKEN_MINUTES", "480")),
        cookie_secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        employee_email_domain=os.getenv("EMPLOYEE_EMAIL_DOMAIN", "itsmarta.com").lower(),
        frontend_origin=os.getenv("FRONTEND_ORIGIN", "http://localhost:5173"),
        # Optional here so login still works without it; RAG code checks when used.
        openai_api_key=os.getenv("OPENAI_API_KEY") or None,
        embedding_model=os.getenv("OPENAI_EMBEDDING_MODEL", "text-embedding-3-small"),
        chat_model=os.getenv("OPENAI_CHAT_MODEL", "gpt-5.4-mini"),
        chroma_path=BASE_DIR / "chroma_db",
        data_dir=BASE_DIR / "data",
    )


settings = _load()
