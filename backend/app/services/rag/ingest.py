import argparse
import sys
from pathlib import Path

from pypdf import PdfReader

from app.core.config import settings
from app.services.rag import store
from app.services.rag.chunking import chunk_sections, chunk_text
from app.services.rag.embeddings import embed_texts

SUPPORTED = {".txt", ".md", ".pdf"}


def read_pages(path: Path) -> list[tuple[int, str]]:
    """Returns (page_number, text). Page 0 means the file has no pages (txt/md)."""
    if path.suffix.lower() == ".pdf":
        reader = PdfReader(str(path))
        return [(i + 1, page.extract_text() or "") for i, page in enumerate(reader.pages)]
    return [(0, path.read_text(encoding="utf-8", errors="replace"))]


def ingest_file(path: Path, audience: str, source: str) -> int:
    is_markdown = path.suffix.lower() == ".md"
    ids, docs, metas = [], [], []
    for page, text in read_pages(path):
        if is_markdown:
            pieces = chunk_sections(text)
        else:
            pieces = [(None, c) for c in chunk_text(text)]
        for i, (section, chunk) in enumerate(pieces):
            ids.append(f"{source}:{page}:{i}")
            docs.append(chunk)
            # Chroma metadata cannot hold None, so "" means "no section"
            metas.append(
                {"audience": audience, "source": source, "page": page, "section": section or ""}
            )

    store.delete_source(source)  # re-ingesting a changed file replaces its old chunks
    if not docs:
        return 0
    store.upsert(ids, embed_texts(docs), docs, metas)
    return len(docs)


def main() -> None:
    parser = argparse.ArgumentParser(description="Load documents into the vector database.")
    parser.add_argument("--reset", action="store_true", help="wipe the database first")
    args = parser.parse_args()

    if args.reset:
        store.reset()
        print("Database wiped.")

    files = chunks = 0
    for audience in ("public", "internal"):  # the folder name decides who may see it
        folder = settings.data_dir / audience
        if not folder.exists():
            continue
        for path in sorted(folder.rglob("*")):
            if path.is_file() and path.suffix.lower() in SUPPORTED:
                source = path.relative_to(settings.data_dir).as_posix()
                n = ingest_file(path, audience, source)
                files += 1
                chunks += n
                note = "" if n else "  (no text found; scanned PDF?)"
                print(f"{source}: {n} chunks{note}")

    if files == 0:
        print("No documents found. Put .txt, .md or .pdf files in data/public or data/internal.")
    else:
        print(f"Done: {files} files, {chunks} chunks.")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
