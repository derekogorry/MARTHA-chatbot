import argparse
import sys

from app.services.rag import store
from app.services.rag.embeddings import embed_query


def main() -> None:
    parser = argparse.ArgumentParser(description="Test retrieval from the command line.")
    parser.add_argument("query", nargs="+")
    parser.add_argument("--role", choices=["guest", "employee"], default="guest")
    parser.add_argument("-k", type=int, default=4)
    args = parser.parse_args()

    audiences = store.audiences_for_role(args.role)
    print(f"Role: {args.role}  ->  allowed audiences: {audiences}\n")
    hits = store.search(embed_query(" ".join(args.query)), audiences, args.k)
    if not hits:
        print("No results. Did you run the ingest step?")
    for h in hits:
        page = f", page {h['page']}" if h["page"] else ""
        print(f"[{h['audience']}] {h['source']}{page}  distance={h['distance']:.3f}")
        print("   " + h["text"][:300].replace("\n", " "))
        print()


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
