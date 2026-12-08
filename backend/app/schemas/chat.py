from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class SourceOut(BaseModel):
    title: str
    note: str | None = None


class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int | None  # None for guest replies, which are never stored
    author: str
    content: str
    sources: list[SourceOut] | None = None


class ConversationSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    updated_at: datetime


class ConversationDetail(ConversationSummary):
    messages: list[MessageOut]


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    conversation_id: int | None = None
    style: Literal["direct", "warm", "guiding"] = "direct"


class ChatOut(BaseModel):
    conversation: ConversationSummary | None = None  # None for guests
    reply: MessageOut
