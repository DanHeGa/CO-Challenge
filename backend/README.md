# Atlas Deployments — Backend

> AI-powered agent that upgrades hackathon projects to production-ready, scalable codebases.

---

## Architecture

```
atlas-deployments/
├── app/
│   ├── main.py               # FastAPI app + lifespan
│   ├── config.py             # Pydantic settings (reads .env)
│   ├── database.py           # Supabase client singleton
│   ├── models/
│   │   └── schemas.py        # Pydantic request/response models
│   ├── services/
│   │   ├── github_service.py # Clone, commit, push, PR
│   │   ├── ai_service.py     # Analyse, roadmap, codegen (Claude)
│   │   └── execution_engine.py # Sequential step runner + rollback
│   └── routers/
│       ├── github.py         # OAuth, repo listing
│       ├── projects.py       # CRUD + analyse + roadmap
│       ├── executions.py     # Start & monitor executions
│       └── hackathons.py     # Hackathon management
├── requirements.txt
├── .env.example
└── README.md
```

---

## Full Request Flow

```
1. User connects GitHub
   POST /api/github/callback  { code }
   → access_token returned to frontend

2. User selects a repo
   POST /api/projects  { repo_url }
   Header: X-User-Id, X-GitHub-Token
   → project created, clone + snapshot run in background

3. Check snapshot is ready
   GET /api/projects/{id}/snapshot
   → { structure_json, summary, commit_hash }

4. Run AI analysis
   POST /api/projects/{id}/analyse
   → { issues, tech_stack, scalability_score, recommendations }

5. Generate roadmap
   POST /api/projects/{id}/roadmap
   → { title, description, steps: [...] }

6. User clicks "Execute"
   POST /api/executions  { roadmap_id }
   Header: X-GitHub-Token
   → execution started in background

7. Poll execution status
   GET /api/executions/{id}
   → { status, steps: [{ status, logs, diff_patch, commit_hash }] }

8. On completion: PR automatically created on GitHub
```

---

## Services

### GitHub Service (`services/github_service.py`)
| Function | Description |
|---|---|
| `exchange_code_for_token` | OAuth code → access token |
| `get_github_user` | Fetch authenticated user |
| `clone_repo` | Clone into local workspace |
| `build_structure_json` | Walk dir tree → nested JSON |
| `read_file_contents` | Read file from workspace |
| `write_file` | Write/overwrite file |
| `commit_changes` | Stage all + commit |
| `push_branch` | Push to remote |
| `create_pull_request` | Open PR via PyGitHub |

### AI Service (`services/ai_service.py`)
| Function | Description |
|---|---|
| `summarise_repository` | 2-3 sentence repo summary |
| `analyse_repository` | Issues, tech stack, score, recommendations |
| `generate_roadmap` | Ordered steps with complexity estimates |
| `generate_step_implementation` | Full file contents for each step |

### Execution Engine (`services/execution_engine.py`)
- Runs steps **sequentially** (one at a time)
- Each step: load files → call AI → write files → commit
- On any step failure: **hard rollback** to pre-execution commit
- On success: push branch + open GitHub PR

---

## Setup

```bash
# 1. Clone & install
git clone ...
cd atlas-deployments
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

# 2. Configure environment
cp .env.example .env
# Fill in SUPABASE_URL, SUPABASE_SERVICE_KEY, GITHUB_CLIENT_ID,
# GITHUB_CLIENT_SECRET, ANTHROPIC_API_KEY

# 3. Run
uvicorn app.main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

---

## Authentication

All project/execution endpoints expect these headers:

| Header | Value |
|---|---|
| `X-User-Id` | Supabase `auth.users.id` of the caller |
| `X-GitHub-Token` | GitHub OAuth access token |

In production, replace header-based auth with JWT middleware that extracts these from a Supabase session token.

---

## Environment Variables

| Variable | Description |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Service role key (bypasses RLS) |
| `GITHUB_CLIENT_ID` | GitHub OAuth App client ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App client secret |
| `GITHUB_REDIRECT_URI` | Callback URL registered in GitHub |
| `ANTHROPIC_API_KEY` | Anthropic API key |
| `WORKSPACE_DIR` | Local directory for cloned repos (default `/tmp/atlas_workspaces`) |
