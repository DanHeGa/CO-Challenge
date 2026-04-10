"""
AI Service
----------
Uses Google Gemini to:
  • Analyse a repository snapshot
  • Generate a structured roadmap with ordered steps
  • Generate code/diffs for each step
"""

import json
from typing import Any

import google.generativeai as genai

from config import get_settings

settings = get_settings()

genai.configure(api_key=settings.gemini_api_key)

MODEL = "gemini-2.0-flash"

# ── Helpers ───────────────────────────────────────────────────────────────────

def _chat(system: str, user: str) -> str:
    """Send a single-turn message and return the text response."""
    model = genai.GenerativeModel(
        model_name=MODEL,
        system_instruction=system,
    )
    response = model.generate_content(user)
    return response.text


def _json_chat(system: str, user: str) -> Any:
    """Same as _chat but requests JSON output and parses it."""
    model = genai.GenerativeModel(
        model_name=MODEL,
        system_instruction=system,
        generation_config=genai.GenerationConfig(
            response_mime_type="application/json",
        ),
    )
    response = model.generate_content(user)
    raw = response.text.strip()
    # Strip accidental markdown fences just in case
    raw = raw.lstrip("```json").lstrip("```").rstrip("```").strip()
    return json.loads(raw)


# ── Repo Analysis ─────────────────────────────────────────────────────────────

def analyse_repository(structure_json: dict, summary: str) -> dict:
    """
    Given the directory structure and a summary, return a structured analysis:
    {
      "issues": [...],
      "tech_stack": {...},
      "scalability_score": 0-10,
      "recommendations": [...],
      "priority_areas": [...]
    }
    """
    system = """You are an expert software architect specialising in taking hackathon
projects and making them production-ready. You analyse code structure and identify
scalability, maintainability, and deployment issues."""

    user = f"""Analyse this repository for production-readiness.

Directory structure:
{json.dumps(structure_json, indent=2)}

Project summary:
{summary}

Return a JSON object with these keys:
- issues: list of objects {{title, description, severity (low|medium|high|critical)}}
- tech_stack: object with detected technologies {{frontend, backend, database, devops}}
- scalability_score: integer 0-10
- recommendations: list of strings (actionable improvements)
- priority_areas: list of strings (what to tackle first)
"""
    return _json_chat(system, user)


# ── Roadmap Generation ────────────────────────────────────────────────────────

def generate_roadmap(analysis: dict, project_summary: str) -> dict:
    """
    Given an analysis, produce a roadmap:
    {
      "title": "...",
      "description": "...",
      "steps": [
        {
          "title": "...",
          "description": "...",
          "order_index": 1,
          "estimated_complexity": 1-5,
          "files_to_change": [...],
          "acceptance_criteria": [...]
        },
        ...
      ]
    }
    """
    system = """You are an expert software architect who creates detailed, executable
roadmaps to upgrade hackathon projects to production quality. Each step must be
concrete, actionable, and independently implementable by an AI agent."""

    user = f"""Create a production-readiness roadmap for this project.

Project summary: {project_summary}

Analysis results:
{json.dumps(analysis, indent=2)}

Return a JSON object with keys:
- title: string
- description: string (2-3 sentences)
- steps: array of objects, each with:
    - title: string
    - description: string
    - order_index: integer starting at 1
    - estimated_complexity: integer 1-5 (1=trivial, 5=very complex)
    - files_to_change: list of file paths (can be approximate)
    - acceptance_criteria: list of strings

Order steps from highest impact / lowest risk first.
Limit to 8 steps maximum.
"""
    return _json_chat(system, user)


# ── Code Generation ───────────────────────────────────────────────────────────

def generate_step_implementation(
    step_title: str,
    step_description: str,
    acceptance_criteria: list[str],
    structure_json: dict,
    file_contents: dict[str, str],
) -> dict:
    """
    Generate the actual code changes for a single roadmap step.
    Returns:
    {
      "explanation": "...",
      "files": [
        {
          "path": "src/components/Button.jsx",
          "action": "create|modify|delete",
          "content": "...",
          "reason": "..."
        },
        ...
      ],
      "commit_message": "..."
    }
    """
    system = """You are an expert software engineer implementing production-grade refactors
for hackathon projects. You write clean, well-structured code and provide complete file
contents (not partial snippets). Follow best practices for the detected tech stack."""

    files_context = "\n\n".join(
        f"=== {path} ===\n{content[:3000]}"
        for path, content in file_contents.items()
    )

    user = f"""Implement the following refactoring step.

Step: {step_title}
Description: {step_description}
Acceptance criteria:
{chr(10).join(f'- {c}' for c in acceptance_criteria)}

Repository structure:
{json.dumps(structure_json, indent=2)}

Relevant file contents:
{files_context}

Return a JSON object with keys:
- explanation: string (what you did and why)
- files: array of objects, each with:
    - path: string (relative to repo root)
    - action: "create" | "modify" | "delete"
    - content: string (complete new file content; omit for delete)
    - reason: string (why this file was changed)
- commit_message: string (conventional commit format)
"""
    return _json_chat(system, user)


# ── Summary generation ────────────────────────────────────────────────────────

def summarise_repository(structure_json: dict, readme_content: str = "") -> str:
    """Return a 2-3 sentence human-readable summary of the repo."""
    system = "You are a technical writer. Summarise the repository in 2-3 sentences."
    user = f"""Directory structure:
{json.dumps(structure_json, indent=2)}

README (if available):
{readme_content[:2000]}
"""
    return _chat(system, user)