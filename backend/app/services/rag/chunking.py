import re

_HEADING = re.compile(r"^(#{1,3})\s+(.+?)\s*$", re.MULTILINE)


def _split_long(text: str, max_chars: int, overlap: int) -> list[str]:
    """Slice one very long paragraph into overlapping windows."""
    pieces: list[str] = []
    start = 0
    while start < len(text):
        end = min(start + max_chars, len(text))
        if end < len(text):
            cut = text.rfind(" ", start, end)  # prefer to cut at a space
            if cut > start + max_chars // 2:
                end = cut
        pieces.append(text[start:end].strip())
        if end >= len(text):
            break
        start = max(end - overlap, start + 1)
    return [p for p in pieces if p]


def chunk_text(text: str, max_chars: int = 1000, overlap: int = 150) -> list[str]:
    """Pack paragraphs into chunks of at most ~max_chars.

    Each new chunk starts with the tail of the previous one (the overlap),
    so a sentence that straddles a boundary still appears whole somewhere.
    """
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    chunks: list[str] = []
    current = ""
    for para in paragraphs:
        pieces = _split_long(para, max_chars, overlap) if len(para) > max_chars else [para]
        for piece in pieces:
            if current and len(current) + len(piece) + 2 > max_chars:
                chunks.append(current)
                tail = current[-overlap:]
                tail = tail[tail.find(" ") + 1 :] if " " in tail else tail
                current = f"{tail}\n\n{piece}"
            else:
                current = f"{current}\n\n{piece}" if current else piece
    if current.strip():
        chunks.append(current)
    return chunks


def chunk_sections(
    text: str, max_chars: int = 1000, overlap: int = 150
) -> list[tuple[str | None, str]]:
    """Markdown-aware: one chunk per heading section (long sections are split further).

    Returns (section_title, chunk_text). The title is repeated at the top of each chunk
    so the chunk still makes sense on its own. Headings with no text under them
    (like a title line) are dropped.
    """
    matches = list(_HEADING.finditer(text))
    if not matches:
        return [(None, c) for c in chunk_text(text, max_chars, overlap)]

    sections: list[tuple[str | None, str]] = []
    intro = text[: matches[0].start()].strip()
    if intro:
        sections.append((None, intro))
    for i, m in enumerate(matches):
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        body = text[m.end() : end].strip()
        if body:
            sections.append((m.group(2), body))

    out: list[tuple[str | None, str]] = []
    for title, body in sections:
        for piece in chunk_text(body, max_chars, overlap):
            out.append((title, f"{title}\n\n{piece}" if title else piece))
    return out
