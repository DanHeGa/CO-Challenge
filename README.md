# Atlas Deployments

Atlas Deployments is an AI-assisted platform for turning hackathon ideas into a more structured, scalable project workflow. It helps teams move beyond the prototype stage by connecting GitHub auth, repository selection, and an analysis flow that can be extended into roadmap generation and automated implementation.

## Problem

Many hackathon projects stay at the idea stage because the codebase is rushed, poorly organized, or difficult to extend after the demo. Common blockers are limited time, weak project structure, and technical debt that makes the next step hard to plan. This project is meant to reduce that gap by providing a clear starting point for repository analysis and follow-up execution.

## Architecture

- `frontend/`: React + Vite UI for GitHub sign-in, repo connection, and scan progress.
- `backend/`: FastAPI service that exposes the core API for repo analysis and orchestration.
- `Supabase`: handles authentication and session storage.
- `GitHub OAuth`: used to sign in and connect a repository.

### Folder Structure

```text
CO-Challenge/
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI pieces such as auth buttons and sign out
│   │   ├── context/         # Authentication context and shared state
│   │   ├── pages/           # App screens: auth, repo connect, roadmap, scanning
│   │   ├── App.tsx          # Main frontend entry component
│   │   └── types.ts         # Shared frontend TypeScript types
│   └── package.json
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── config.py            # Environment and settings configuration
│   ├── database.py          # Supabase client setup
│   ├── routers/             # API route handlers
│   ├── services/            # GitHub, AI, and execution logic
│   ├── models/              # Pydantic schemas
│   └── requirements.txt
└── README.md
```

The flow is intentionally simple:

1. User signs in with GitHub.
2. User connects a repository.
3. The app moves into a repo review / scan flow.
4. The backend can be extended to produce analysis, roadmap steps, and execution results.

## Run Locally

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at the local Vite URL shown in the terminal.

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

# 2. Configure environment
cp .env.example .env
# Fill in SUPABASE_URL, SUPABASE_SERVICE_KEY, GITHUB_CLIENT_ID,
# GITHUB_CLIENT_SECRET, ANTHROPIC_API_KEY

# 3. Run
uvicorn main:app --reload --port 8000
```

## AI Usage

AI was used during development to:

- speed up UI scaffolding and TypeScript component wiring,
- help diagnose React, TypeScript, and backend import errors,
- refine the README and project structure documentation,
- keep the implementation focused while still leaving room for future scaling.

## Notes

This is a hackathon-friendly implementation. It demonstrates the end-to-end flow in a minimal way, while keeping the structure clear enough to grow into a more production-ready system later.
