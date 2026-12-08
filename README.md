# MARTHA

**Metropolitan Atlanta Rapid Transit Human Assistant**: a role-aware chatbot for MARTA riders and employees.
Capstone / internship project.

MARTHA answers questions using only documents it has been given, cites its sources, and shows different
information to different people. Guests see public MARTA material. Signed-in employees (email on the MARTA
domain) also see internal documents. If the documents don't contain the answer, MARTHA says so instead of guessing.

## How it works

```mermaid
flowchart LR
    U[Browser: React + TypeScript] -->|/api, same-origin cookie| API[FastAPI]
    API --> AUTH[Auth: argon2 + JWT cookie]
    API --> DB[(SQLite: users, saved chats)]
    API --> RAG[RAG service]
    RAG -->|embed question| OAI[(OpenAI embeddings)]
    RAG -->|query with role filter| CH[(Chroma vector store)]
    RAG -->|question + excerpts| LLM[(OpenAI chat model)]
    ING[ingest script] -->|chunk + embed| CH
    DOCS[data/public and data/internal] --> ING
```

**Request flow**

1. The user asks a question. The server decides their role: `employee` if their verified email ends with the
   employee domain, otherwise `guest`.
2. The question is embedded and searched in Chroma. **The role filter runs inside the database query**, so a
   guest's search can never return an internal chunk. It is not hidden afterwards.
3. If no chunk is close enough (relevance cutoff), MARTHA returns a fixed "I couldn't find that" reply and
   makes no model call.
4. Otherwise the best chunks go to the chat model with strict instructions: answer only from the excerpts,
   treat excerpts as data (not instructions), and cite them as numbered sources.
5. Citations come back as source chips (document name plus section or page). Signed-in users' chats are saved.

## Project layout

## Setup (Windows / PowerShell)

Requirements: Python 3.10+, Node 20+, an OpenAI API key with credit.

```powershell
# Backend
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env      # then edit .env: SECRET_KEY, OPENAI_API_KEY, OPENAI_CHAT_MODEL

# Load the documents into the vector store
python -m app.services.rag.fetch_public         # downloads current public MARTA pages
python -m app.services.rag.ingest --reset
python -m app.services.rag.evaluate             # checks retrieval quality and the relevance cutoff

uvicorn app.main:app --reload                   # http://127.0.0.1:8000  (docs at /docs)
```

```powershell
# Frontend (second terminal)
cd frontend
npm install
npm run dev                                     # http://localhost:5173
```

Open http://localhost:5173. The dev server proxies `/api` to the backend.

## Data sources

- **Public:** current pages from itsmarta.com (new rider guide, safety and security, lost and found,
  Mobility FAQ, Breeze how-to sheet), fetched politely with robots.txt respected. URLs and retrieval dates
  are in `backend/data/public/sources.json`. `marta-contacts.md` is a hand-compiled list of phone numbers.
- **Internal:** `sample-employee-handbook.md` is **fictional**. Real internal documents need MARTA approval
  and go in `data/internal/`, which is never committed.

Fares and fare media changed in 2026, so older rider-guide PDFs are deliberately not loaded.

## Tests

```powershell
cd backend
python -m pytest -q
```

## Demo script (about 5 minutes)

1. **Landing and splash.** Show the loading animation, then the landing page.
2. **Guest.** Continue as guest and ask "How much is a single trip?" (expect $2.50 with a source chip).
3. **Honesty.** Ask "Can I bring my pet dog on the train?" (expect a polite "couldn't find that", not an invention).
4. **Role-based access.** As a guest ask "How do I report a safety incident?" and note the guest-safe answer. Sign out,
   register with an `@itsmarta.com` address, ask again, and show the handbook procedure with its citation.
5. **Saved chats.** Reload the page, reopen the previous conversation from the sidebar.
6. **Styles.** Open Settings and switch response style (direct / warm) and ask the same question.

## Limitations (be upfront about these)

- Employee verification is simulated: any address ending in the employee domain is treated as an employee.
  A real deployment needs email confirmation or single sign-on.
- Guests have no conversational memory; follow-up questions only work for signed-in users.
- Answers are only as good as the documents. Hand-compiled files and scraped pages can go stale and should
  be re-fetched and re-evaluated regularly.
- Two MARTA pages (Ride with Respect, Mobility) load their text with JavaScript and can't be fetched automatically.
- The internal handbook is a fictional stand-in.
- SQLite and a local Chroma folder suit a demo, not production scale.
- Rate limits (per session, per IP, and a global daily cap on questions) are kept in memory, so they reset when the server restarts and are not shared between multiple server processes.

## Tech

React 19, TypeScript, Vite 6, Tailwind v4, FastAPI, SQLAlchemy + SQLite, argon2, JWT in an httpOnly cookie,
OpenAI embeddings and chat, ChromaDB.

