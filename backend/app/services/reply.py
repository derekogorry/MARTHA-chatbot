from app.services.rag.answer import answer


def generate_reply(
    text: str, role: str, style: str, history: list[tuple[str, str]] | None = None
) -> tuple[str, list[dict]]:
    """The seam the chat endpoint calls. Now backed by real retrieval + the OpenAI model."""
    return answer(text, role, style, history or [])
