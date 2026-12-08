import argparse
import json
import re
import sys
import time
from datetime import date
from urllib.parse import urlparse
from urllib.robotparser import RobotFileParser

import httpx
from bs4 import BeautifulSoup

from app.core.config import settings

USER_AGENT = "MARTHA-capstone/1.0 (student internship project; public pages only)"

# Edit this list freely. Prefer CURRENT pages: fares and fare media changed in 2026,
# so older PDFs would produce wrong answers. Names become file names.
SOURCES = [
    {"name": "new-rider-guide", "url": "https://itsmarta.com/ride/customer-service/new-rider-guide"},
    {"name": "safety-and-security", "url": "https://www.itsmarta.com/safety-and-security.aspx"},
    {"name": "ride-with-respect", "url": "https://itsmarta.com/marta-ride-with-respect.aspx"},
    {"name": "marta-mobility", "url": "https://itsmarta.com/marta-mobility.aspx"},
    {"name": "lost-and-found", "url": "https://www.itsmarta.com/lost-and-found.aspx"},
    {"name": "mobility-faq", "url": "https://itsmarta.com/uploadedFiles/Get_to_Know_MARTA/System_Information/Accessible_Services/Mobility%20FAQs_As%207-2026.pdf"},
    {
        "name": "breeze-how-to-2026",
        "url": "https://itsmarta.com/uploadedFiles/More/MARTA_Capital_Projects/State-of-Good-Repair_Projects/Better_Breeze/Breeze%20-%20How%20To%20Sheet%208.5x11%20-%202026%20-%20v8.pdf",
    },
]

_robots: dict[str, RobotFileParser] = {}


def allowed(url: str) -> bool:
    """Respect robots.txt. An unreachable or missing robots.txt means no restrictions."""
    p = urlparse(url)
    base = f"{p.scheme}://{p.netloc}"
    rp = _robots.get(base)
    if rp is None:
        rp = RobotFileParser()
        try:
            r = httpx.get(base + "/robots.txt", headers={"User-Agent": USER_AGENT},
                          timeout=15, follow_redirects=True)
            rp.parse(r.text.splitlines() if r.status_code == 200 else [])
        except Exception:
            rp.parse([])
        _robots[base] = rp
    return rp.can_fetch(USER_AGENT, url)


def html_to_markdown(html: str) -> tuple[str, str]:
    """Headings become #/##/### lines (our chunker splits on them); lists and tables become lines."""
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "nav", "footer", "aside", "form", "noscript", "svg"]):
        tag.decompose()
    root = soup.find("main") or soup.find(id="content") or soup.body or soup

    lines: list[str] = []
    for el in root.find_all(["h1", "h2", "h3", "h4", "p", "li", "tr"]):
        if el.name == "li" and el.find("li"):
            continue  # parent of a nested list: the children are handled on their own
        if el.name in ("p", "li") and el.find_parent("tr"):
            continue  # already part of the table row
        if el.name == "p" and el.find_parent("li"):
            continue  # already part of the list item
        if el.name == "tr":
            text = " | ".join(c.get_text(" ", strip=True) for c in el.find_all(["th", "td"]))
        else:
            text = el.get_text(" ", strip=True)
        text = re.sub(r"\s+", " ", text).strip()
        if len(text) < 2 or text.strip("| ") == "":
            continue
        prefix = {"h1": "# ", "h2": "## ", "h3": "### ", "h4": "### ", "li": "- "}.get(el.name, "")
        line = prefix + text
        if lines and lines[-1] == line:
            continue
        lines.append(line)

    title = (soup.title.string or "").strip() if soup.title and soup.title.string else ""
    return "\n\n".join(lines), title


def main() -> None:
    parser = argparse.ArgumentParser(description="Download public MARTA pages into data/public.")
    parser.add_argument("--only", help="fetch just one source by name")
    args = parser.parse_args()

    out_dir = settings.data_dir / "public"
    out_dir.mkdir(parents=True, exist_ok=True)
    meta_path = out_dir / "sources.json"
    meta = json.loads(meta_path.read_text("utf-8")) if meta_path.exists() else {}

    saved = failed = 0
    with httpx.Client(headers={"User-Agent": USER_AGENT}, follow_redirects=True, timeout=30) as client:
        for src in SOURCES:
            if args.only and src["name"] != args.only:
                continue
            name, url = src["name"], src["url"]

            if not allowed(url):
                print(f"SKIPPED {name}: robots.txt disallows it. Download it manually in your browser.")
                failed += 1
                continue
            try:
                r = client.get(url)
            except Exception as e:
                print(f"FAILED  {name}: {e}")
                failed += 1
                continue
            if r.status_code != 200:
                print(f"FAILED  {name}: HTTP {r.status_code} (check the URL, or download it manually)")
                failed += 1
                continue

            is_pdf = "pdf" in r.headers.get("content-type", "").lower() or url.lower().endswith(".pdf")
            if is_pdf:
                filename = f"{name}.pdf"
                (out_dir / filename).write_bytes(r.content)
                size = f"{len(r.content) // 1024} KB"
                title = name
            else:
                text, title = html_to_markdown(r.text)
                if len(text) < 500:
                    print(f"FAILED  {name}: only {len(text)} characters of text (page may need JavaScript)")
                    failed += 1
                    continue
                filename = f"{name}.md"
                (out_dir / filename).write_text(text + "\n", encoding="utf-8")
                size = f"{len(text)} characters"

            meta[filename] = {"url": url, "retrieved": date.today().isoformat(), "title": title}
            print(f"SAVED   {filename}  ({size})")
            saved += 1
            time.sleep(1)  # be polite

    meta_path.write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nDone: {saved} saved, {failed} not saved.")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()

