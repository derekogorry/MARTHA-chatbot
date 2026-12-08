import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.auth import COOKIE, get_current_user
from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.conversation import Conversation, Message
from app.models.user import User
from app.schemas.chat import ChatIn, ChatOut, ConversationDetail, ConversationSummary
from app.services.reply import generate_reply

log = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["chat"])

HISTORY_MESSAGES = 6


def get_optional_user(request: Request, db: Session = Depends(get_db)) -> User | None:
    """Like get_current_user, but anonymous visitors (guests) are allowed."""
    token = request.cookies.get(COOKIE)
    user_id = decode_access_token(token) if token else None
    return db.get(User, user_id) if user_id is not None else None


def _make_title(text: str) -> str:
    text = " ".join(text.split())
    return text if len(text) <= 40 else text[:40].rstrip() + "..."


@router.post("/chat", response_model=ChatOut)
def chat(
    body: ChatIn,
    user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    role = user.role if user else "guest"

    # Look up the existing conversation first (we need its history for the answer).
    conv = None
    if user is not None and body.conversation_id is not None:
        # Filtering by user_id means you can only ever touch your own chats.
        conv = db.scalar(
            select(Conversation).where(
                Conversation.id == body.conversation_id,
                Conversation.user_id == user.id,
            )
        )
        if conv is None:
            raise HTTPException(status_code=404, detail="Conversation not found")

    history = [(m.author, m.content) for m in conv.messages[-HISTORY_MESSAGES:]] if conv else []

    try:
        content, sources = generate_reply(body.message, role, body.style, history)
    except Exception:
        # Nothing has been written to the database yet, so nothing half-saved is left behind.
        log.exception("Could not generate a reply")
        raise HTTPException(
            status_code=503, detail="MARTHA could not reach the AI service. Please try again."
        )

    if user is None:
        # Guest: answer only, store nothing.
        return {
            "conversation": None,
            "reply": {"id": None, "author": "assistant", "content": content, "sources": sources},
        }

    if conv is None:
        conv = Conversation(user_id=user.id, title=_make_title(body.message))
        db.add(conv)
        db.flush()  # assigns conv.id without committing yet

    db.add(Message(conversation_id=conv.id, author="user", content=body.message))
    reply = Message(conversation_id=conv.id, author="assistant", content=content, sources=sources)
    db.add(reply)
    conv.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(conv)
    db.refresh(reply)
    return {"conversation": conv, "reply": reply}


@router.get("/conversations", response_model=list[ConversationSummary])
def list_conversations(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.scalars(
        select(Conversation)
        .where(Conversation.user_id == user.id)
        .order_by(Conversation.updated_at.desc())
    ).all()


@router.get("/conversations/{conversation_id}", response_model=ConversationDetail)
def get_conversation(
    conversation_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = db.scalar(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == user.id,
        )
    )
    if conv is None:
        # 404, not 403: don't reveal that someone else's chat exists.
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv
