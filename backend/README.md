# CareerCraft FastAPI Backend

This backend is designed for remote frontend usage (another laptop) and supports:

- Quick Start demo payload
- ATS scoring
- Job description parsing
- Bullet enhancement (single + bulk)
- Skill gap analysis
- Interview question generation
- Cover letter generation
- PDF + HTML export
- Save/list/get session data in Supabase

## 1) Setup

```bash
cd backend
python -m venv .venv
# Windows
.venv\\Scripts\\activate
# macOS/Linux
# source .venv/bin/activate
pip install -r requirements.txt
```

Copy env:

```bash
copy .env.example .env
```

Then configure `.env`:

- `FRONTEND_ORIGINS` should include frontend machine URL(s), e.g.:
  - `http://192.168.1.20:3000`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `CLAUDE_API_KEY`

AI provider options:

- `AI_PROVIDER=auto` (tries Ollama first, then Claude)
- `AI_PROVIDER=ollama` (force local Ollama only)
- `AI_PROVIDER=claude` (force Claude only)
- `AI_PROVIDER=none` (disable AI, use deterministic fallbacks)

If using Ollama (no API key):

- Set `AI_PROVIDER=ollama`
- Set `OLLAMA_BASE_URL=http://localhost:11434`
- Set `OLLAMA_MODEL=qwen3:4b` (or another installed model)
- Set `OLLAMA_NUM_GPU=0` to force CPU-only inference

### Ollama setup (Windows)

1. Install from https://ollama.com/download/windows
2. Open terminal and run:

```bash
ollama pull qwen2.5:7b
ollama list
```

3. Keep Ollama running (it runs as a local service), then start FastAPI.

## 2) Run

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Health check:

- `GET http://<backend-ip>:8000/health`

## 3) Supabase

Run schema in Supabase SQL editor:

- `supabase/schema.sql`

## 4) Core endpoints

- `GET /api/quick-start`
- `POST /api/job-description/parse`
- `POST /api/ats/score`
- `POST /api/bullets/enhance`
- `POST /api/bullets/enhance-bulk`
- `POST /api/skills/gap`
- `POST /api/interview/questions`
- `POST /api/cover-letter`
- `POST /api/export/pdf`
- `POST /api/export/html`
- `POST /api/resumes/save`
- `GET /api/resumes/list/{user_id}`
- `GET /api/resumes/{session_id}`

## 5) Frontend integration notes

From your frontend laptop, call:

- `http://<backend-ip>:8000/...`

Example:

```ts
await fetch("http://192.168.1.10:8000/api/ats/score", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ resume_text, job_description }),
});
```

If Claude is not configured, endpoints return deterministic fallback content.

If Ollama is configured, endpoints use local AI with no cloud API key.
