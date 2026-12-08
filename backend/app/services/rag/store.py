import chromadb

from app.core.config import settings

COLLECTION = "martha_docs"
_client = None


def _get_client():
    global _client
    if _client is None:
        _client = chromadb.PersistentClient(path=str(settings.chroma_path))
    return _client


def _collection():
    return _get_client().get_or_create_collection(name=COLLECTION)


def audiences_for_role(role: str) -> list[str]:
    """The access rule. Decided on the server from the user's role, never from the browser."""
    return ["public", "internal"] if role == "employee" else ["public"]


def reset() -> None:
    try:
        _get_client().delete_collection(COLLECTION)
    except Exception:
        pass  # nothing to delete


def delete_source(source: str) -> None:
    _collection().delete(where={"source": source})


def upsert(ids, embeddings, documents, metadatas) -> None:
    _collection().upsert(ids=ids, embeddings=embeddings, documents=documents, metadatas=metadatas)


def search(query_embedding: list[float], audiences: list[str], k: int = 4) -> list[dict]:
    res = _collection().query(
        query_embeddings=[query_embedding],
        n_results=k,
        where={"audience": {"$in": audiences}},  # filter happens INSIDE the search
        include=["documents", "metadatas", "distances"],
    )
    hits = []
    for doc, meta, dist in zip(res["documents"][0], res["metadatas"][0], res["distances"][0]):
        hits.append(
            {
                "text": doc,
                "source": meta["source"],
                "page": meta.get("page", 0),  # 0 = not a paged document
                "section": meta.get("section", ""),  # "" = no heading
                "audience": meta["audience"],
                "distance": dist,  # smaller = more similar
            }
        )
    return hits
