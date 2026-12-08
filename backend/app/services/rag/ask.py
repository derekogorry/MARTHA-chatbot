import argparse
import sys

from app.services.rag.answer import answer


def main() -> None:
    parser = argparse.ArgumentParser(description="Ask MARTHA a question from the command line.")
    parser.add_argument("question", nargs="+")
    parser.add_argument("--role", choices=["guest", "employee"], default="guest")
    parser.add_argument("--style", choices=["direct", "warm", "guiding"], default="direct")
    args = parser.parse_args()

    text, sources = answer(" ".join(args.question), args.role, args.style, [])
    print(f"\n{text}\n")
    for s in sources:
        print(f"  source: {s['title']}" + (f" - {s['note']}" if s["note"] else ""))
    if not sources:
        print("  (no sources)")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
