import argparse
import sys

from app.services.rag import store
from app.services.rag.answer import MAX_DISTANCE, TOP_K, answer
from app.services.rag.embeddings import embed_query

# (question, role, text that a correct retrieved chunk should contain).
# These facts came from MARTA's pages in December 2026. If a case fails, either the page
# changed (update the expectation) or the scrape missed that content.
POSITIVE = [
    ("How much is a single trip?", "guest", "2.50"),
    ("How much does a Breeze card cost?", "guest", "2.00"),
    ("What time do trains run on weekdays?", "guest", "4:45"),
    ("What is the customer service phone number?", "guest", "404-848-5000"),
    ("Are MARTA buses wheelchair accessible?", "guest", "wheelchair"),
    ("Can I bring my dog on the train?", "guest", "pet"),
    ("How do I report a safety concern to MARTA police?", "guest", "404-848-4911"),
    ("How long does lost and found keep items?", "guest", "30"),
    # sample (fictional) internal handbook, employees only
    ("How do I report a safety incident?", "employee", "incident report"),
]

# Questions MARTHA should NOT answer (out of scope, or internal-only asked by a guest).
NEGATIVE = [
    ("What is the best pizza in Atlanta?", "guest"),
    ("Who won the Super Bowl?", "guest"),
    ("Can I bring my pet dog on the train?", "guest"),  # not covered by our sources; must not be invented
    ("What is the uniform policy?", "guest"),
]


def best_hits(question: str, role: str) -> list[dict]:
    return store.search(embed_query(question), store.audiences_for_role(role), TOP_K)


def main() -> None:
    parser = argparse.ArgumentParser(description="Check retrieval quality and the relevance cutoff.")
    parser.add_argument("--full", action="store_true", help="also print the model's answers (costs a little)")
    args = parser.parse_args()

    failures = 0
    pos, neg = [], []
    print(f"Relevance cutoff in use: {MAX_DISTANCE}\n")

    print("Questions that SHOULD be answerable:")
    for q, role, expected in POSITIVE:
        hits = best_hits(q, role)
        found = next(((i, h) for i, h in enumerate(hits, 1) if expected.lower() in h["text"].lower()), None)
        if found:
            rank, h = found
            pos.append(h["distance"])
            ok = h["distance"] <= MAX_DISTANCE
            print(f"  [{'PASS' if ok else 'TOO FAR'}] {q}  (rank {rank}, distance {h['distance']:.3f}, {h['source']})")
        else:
            ok = False
            best = f"{hits[0]['distance']:.3f}" if hits else "none"
            print(f"  [MISSING] {q}  (no retrieved chunk contains '{expected}'; best distance {best})")
        if not ok:
            failures += 1
        if args.full:
            text, _ = answer(q, role, "direct", [])
            print("      ->", text[:300].replace("\n", " "))

    print("\nQuestions that should be DECLINED:")
    for q, role in NEGATIVE:
        hits = best_hits(q, role)
        best = hits[0]["distance"] if hits else 9.9
        neg.append(best)
        ok = best > MAX_DISTANCE
        print(f"  [{'PASS' if ok else 'ANSWERS ANYWAY'}] {q}  (best distance {best:.3f})")
        if not ok:
            failures += 1

    print()
    if pos and neg:
        hi, lo = max(pos), min(neg)
        if hi < lo:
            print(f"Cleanly separable: answerable up to {hi:.2f}, unanswerable from {lo:.2f}. "
                  f"Suggested RELEVANCE_MAX_DISTANCE about {(hi + lo) / 2:.2f}.")
        else:
            print(f"Overlap: some answerable questions ({hi:.2f}) are farther than some unanswerable ones "
                  f"({lo:.2f}). A single cutoff can't separate them; improve chunking or add content.")
    print(f"{failures} case(s) need attention.")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()

