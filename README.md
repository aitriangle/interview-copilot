# InterviewCopilot

Real-time AI interview assistant that listens to interview questions via speech-to-text, retrieves relevant context from your CV using RAG, and streams tailored answers through Claude — directly in your browser during a live interview.

---

## Features

- **Live speech-to-text** — browser-native Web Speech API (Chrome / Edge), zero cost
- **RAG-powered answers** — your CV and STAR stories are chunked and stored in Qdrant; relevant context is retrieved per question
- **Job description awareness** — load a JD via URL, file upload, or paste; answers are automatically tailored to the specific role
- **Multi-provider AI** — Claude (default) or GPT-4o selectable per session
- **Application tracker** — manage job applications with status, interview dates, and per-app JDs
- **Semantic answer cache** — near-identical questions reuse cached answers for instant responses
- **Auth** — JWT-based email/password registration and login
- **Dark mode** — full light/dark theme support

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| State | Zustand |
| Backend | FastAPI (Python 3.12), WebSocket |
| AI | Anthropic Claude API (`claude-sonnet-4-20250514`) |
| Speech | Web Speech API (browser-native) |
| Vector DB | Qdrant (local embedded or Docker server) |
| Embeddings | fastembed — `BAAI/bge-small-en-v1.5` (local, no API key) |
| Database | SQLite via SQLAlchemy async |

---

## Prerequisites

| Tool | Minimum version | Notes |
|---|---|---|
| Node.js | 18 | For the Next.js frontend |
| Python | 3.12 | For the FastAPI backend |
| Git | any | To clone the repo |
| Docker | optional | Only needed for Qdrant server mode |

> **Qdrant local mode** (default): No Docker required. The app manages an embedded Qdrant instance at `api/data/qdrant_db/`. Works perfectly for development and single-user use.

---

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/realmanialabs/interview-copilot.git
cd interview-copilot
```

### 2. Backend setup

```bash
cd api

# Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate        # macOS / Linux
# .venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Create your environment file
cp env_sample .env
```

Open `api/.env` and fill in the required values (see [Environment Variables](#environment-variables) below).

Start the backend:

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`. Interactive docs: `http://localhost:8000/docs`.

### 3. Frontend setup

```bash
cd web

# Install dependencies
npm install

# Create your environment file
cp env_sample .env.local
```

The default values in `web/env_sample` work without modification for local development.

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:3000` in Chrome or Edge.

---

## Environment Variables

### Backend — `api/.env`

Copy `api/env_sample` to `api/.env` and fill in the values below.

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | **Yes** | Claude API key — get one at [console.anthropic.com](https://console.anthropic.com/) |
| `ANTHROPIC_MODEL` | No | Model ID (default: `claude-sonnet-4-20250514`) |
| `ANTHROPIC_MAX_TOKENS` | No | Max tokens per response (default: `4096`) |
| `OPENAI_API_KEY` | No | Only needed to use GPT-4o as the answer provider |
| `OPENAI_MODEL` | No | OpenAI model ID (default: `gpt-4o-mini`) |
| `QDRANT_LOCAL_PATH` | No | Path for embedded Qdrant (default: `./data/qdrant_db`). Set to empty to use server mode |
| `QDRANT_URL` | No | Qdrant server URL — used only when `QDRANT_LOCAL_PATH` is empty |
| `QDRANT_API_KEY` | No | Qdrant Cloud API key (leave blank for local) |
| `QDRANT_COLLECTION_NAME` | No | Collection name (default: `candidate_documents`) |
| `EMBEDDING_MODEL` | No | fastembed model (default: `BAAI/bge-small-en-v1.5`) |
| `EMBEDDING_DIMENSIONS` | No | Must match the chosen embedding model (default: `384`) |
| `JWT_SECRET_KEY` | No | Secret for signing JWTs — **change before production** |
| `JWT_EXPIRE_MINUTES` | No | Token expiry in minutes (default: `10080` = 7 days) |
| `DATABASE_URL` | No | SQLAlchemy connection string (default: SQLite at `data/app.db`) |
| `APP_ENV` | No | `development` or `production` |
| `CORS_ORIGINS` | No | Comma-separated allowed origins (default: `http://localhost:3000`) |
| `LOG_LEVEL` | No | Python log level (default: `INFO`) |
| `MAX_UPLOAD_SIZE_MB` | No | Max CV upload size (default: `10`) |
| `RAG_TOP_K` | No | Number of chunks retrieved per question (default: `5`) |

### Frontend — `web/.env.local`

Copy `web/env_sample` to `web/.env.local`. No secrets are stored in the frontend.

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_WS_URL` | Backend WebSocket URL (default: `ws://localhost:8000/ws`) |
| `NEXT_PUBLIC_API_URL` | Backend REST URL (default: `http://localhost:8000`) |

---

## Project Structure

```
interview-copilot/
├── api/                        # FastAPI backend
│   ├── app/
│   │   ├── core/               # Config, database, auth utilities
│   │   ├── models/             # SQLAlchemy ORM models + Pydantic schemas
│   │   ├── routers/            # HTTP + WebSocket route handlers
│   │   │   ├── auth.py         # Register / login / /me
│   │   │   ├── applications.py # CRUD for job applications
│   │   │   ├── ws.py           # WebSocket interview session
│   │   │   ├── admin.py        # CV upload, JD management, cache
│   │   │   ├── documents.py    # Document upload to Qdrant
│   │   │   └── history.py      # Q&A history
│   │   └── services/
│   │       ├── claude_client.py      # Streaming Claude API calls
│   │       ├── openai_client.py      # Streaming OpenAI API calls
│   │       ├── rag_service.py        # Qdrant retrieval
│   │       ├── data_indexer.py       # CV + JD indexing pipeline
│   │       ├── document_processor.py # PDF / DOCX / TXT text extraction
│   │       ├── cv_extractor.py       # Claude-based CV → JSON profile
│   │       ├── intent_classifier.py  # Question intent classification
│   │       └── cache_service.py      # Semantic answer cache
│   ├── data/                   # Runtime data (gitignored)
│   │   ├── app.db              # SQLite database
│   │   ├── qdrant_db/          # Embedded Qdrant vector store
│   │   ├── candidate_profile.json
│   │   ├── star_stories.md
│   │   └── job_description.md
│   ├── prompts/                # System prompt templates per intent
│   ├── env_sample              # Copy to .env and fill in API keys
│   └── requirements.txt
│
└── web/                        # Next.js frontend
    ├── app/
    │   ├── (auth)/             # Public pages: login, register, onboarding
    │   └── (app)/              # Authenticated pages: dashboard, applications, interview
    ├── components/
    │   ├── AdminDrawer.tsx     # CV upload + JD management + cache panel
    │   ├── InterviewSession.tsx
    │   └── ...
    ├── stores/                 # Zustand state: auth, theme
    ├── lib/                    # API helpers, config
    ├── env_sample              # Copy to .env.local
    └── package.json
```

---

## How to Use

### 1. Create an account

Navigate to `http://localhost:3000/register`, create an account and complete the onboarding flow.

### 2. Upload your CV

Click the **Admin** (⚙) button in the interview session or go to the admin drawer. Under **CV Upload**, drop in your CV (PDF, DOCX, or TXT). Claude will extract a structured profile and generate STAR interview stories — this takes ~20–40 seconds.

### 3. Add a Job Description (recommended)

In the Admin drawer, switch to the **Job Description** tab. You can:
- Paste a job posting URL (works for most sites; LinkedIn requires manual paste)
- Upload a `.txt` or `.md` file
- Paste text directly

Once saved, every answer will be tailored to the specific role and interviewer.

### 4. Start an interview session

From the **Applications** page, open an application and click **Start Interview**. The session opens a WebSocket connection to the backend.

- **Speak** your question — the browser's speech recognition transcribes it automatically
- Or **type** the question and press Enter
- The answer streams back in real-time

### 5. Track applications

Use the **Applications** section to track job applications with status, interview dates, notes, and per-application job descriptions.

---

## Running in Production

### Backend

```bash
# Use a production ASGI server
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

Set these variables in `api/.env` for production:
- `APP_ENV=production`
- `JWT_SECRET_KEY=<long-random-string>`
- `CORS_ORIGINS=https://your-frontend-domain.com`

### Frontend

```bash
cd web
npm run build
npm start
```

Or deploy to [Vercel](https://vercel.com) — connect the `web/` directory as the project root and set the environment variables in the Vercel dashboard.

---

## Qdrant: Local vs Docker

**Local mode (default)** — no extra setup:
```env
QDRANT_LOCAL_PATH=./data/qdrant_db
```

**Docker server mode** — for multi-user or production use:
```bash
docker run -p 6333:6333 -v $(pwd)/qdrant_storage:/qdrant/storage qdrant/qdrant
```
Then in `api/.env`:
```env
QDRANT_LOCAL_PATH=
QDRANT_URL=http://localhost:6333
```

---

## Browser Compatibility

Speech recognition requires **Chrome** or **Edge** (desktop). Other browsers fall back to manual text input. The rest of the app works in all modern browsers.

---

## License

MIT
