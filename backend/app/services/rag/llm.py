from app.core.config import settings
from app.services.openai_client import get_client


def complete(messages: list[dict]) -> str:
    """One chat completion. Deliberately no temperature/max_tokens: some models reject them."""
    resp = get_client().chat.completions.create(model=settings.chat_model, messages=messages)
    return (resp.choices[0].message.content or "").strip()
