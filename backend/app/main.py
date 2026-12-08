from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.chat import router as chat_router
from app.core.config import settings
from app.db.session import Base, engine
from app.models import conversation as _conversation_model  # noqa: F401  (registers tables)
from app.models import user as _user_model  # noqa: F401

# Creates any missing tables on startup (new tables only; existing ones are untouched).
Base.metadata.create_all(bind=engine)

app = FastAPI(title="MARTHA API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(chat_router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


from app.core.ratelimit import install_rate_limit
install_rate_limit(app)

