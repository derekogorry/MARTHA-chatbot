from app.core.config import settings
from app.services.openai_client import get_client


def embed_texts(texts: list[str]) -> list[list[float]]:
    """Turn texts into vectors (lists of floats). Sent in batches of 100."""
    client = get_client()
    vectors: list[list[float]] = []
    for i in range(0, len(texts), 100):
        resp = client.embeddings.create(model=settings.embedding_model, input=texts[i : i + 100])
        vectors.extend(item.embedding for item in resp.data)
    return vectors


def embed_query(text: str) -> list[float]:
    return embed_texts([text])[0]
