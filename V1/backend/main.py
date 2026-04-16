from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Any, List, Optional
import io
import json
import re
import zipfile

from app.core.prompt_loader import load_master_instructions
from app.agents.planner_agent import PlannerAgent

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PlanInput(BaseModel):
    goal: str
    logic: str


class CodeInput(BaseModel):
    goal: str
    logic: str
    plan: str = ""


class ExportProjectInput(BaseModel):
    projectTitle: Optional[str] = None
    goal: str
    logic: str
    plan: str = ""
    code: str = ""
    note: str = "No note provided"
    version: int = 1
    createdAt: Optional[str] = None
    evolutionHistory: List[Any] = []


def sanitize_slug(text: str) -> str:
    text = text.strip().lower()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    text = re.sub(r"-+", "-", text).strip("-")
    return text or "gladme-project"


def build_readme(payload: ExportProjectInput) -> str:
    title = payload.projectTitle or f"GladME Project V{payload.version}"
    return f"""# {title}

## GladME Export Package

This project was exported from GladME Studio.

## Version
V{payload.version}

## Goal
{payload.goal}

## Logic
{payload.logic}

## Plan
{payload.plan if payload.plan.strip() else "No generated plan was available at export time."}

## Evolution Note
{payload.note}

## Export Timestamp
{payload.createdAt or "Not recorded"}

## Package Structure

- `README.md` : project overview
- `gladme-project.json` : machine-readable project manifest
- `docs/goal.md` : goal description
- `docs/logic.md` : logic description
- `docs/plan.md` : generated plan
- `docs/evolution-note.md` : version note
- `docs/evolution-history.json` : saved evolution history
- `src/generated_code.py` : generated code snapshot

## Suggested Next Step

Open this project in your preferred development environment and continue implementation from the exported architecture, plan, and code snapshot.
"""


def generate_stub_code(goal: str, logic: str, plan: str) -> str:
    return f'''"""
GladME Generated Code Skeleton
"""

from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def root():
    return {{
        "message": "Generated starter service from GladME"
    }}


def get_project_context():
    return {{
        "goal": {goal!r},
        "logic": {logic!r},
        "plan": {plan!r}
    }}


@app.get("/context")
def context():
    return get_project_context()


def main():
    print("GladME generated starter project")
    print("Goal:", {goal!r})
    print("Logic:", {logic!r})


if __name__ == "__main__":
    main()
'''


@app.get("/")
def root():
    return {"message": "GladME Backend Running"}


@app.get("/test")
def test():
    prompt = load_master_instructions()
    return {"preview": prompt[:300]}


@app.post("/plan")
def generate_plan(data: PlanInput):
    planner = PlannerAgent()
    result = planner.run(data.goal, data.logic)
    return {"plan": result}


@app.post("/code")
def generate_code(data: CodeInput):
    generated = generate_stub_code(data.goal, data.logic, data.plan)
    return {"code": generated}


@app.post("/export-project")
def export_project(payload: ExportProjectInput):
    title = payload.projectTitle or f"GladME Project V{payload.version}"
    slug = sanitize_slug(title)
    folder_name = f"{slug}-v{payload.version}"

    manifest = {
        "project_name": title,
        "generated_by": "GladME Studio",
        "version": payload.version,
        "goal": payload.goal,
        "logic": payload.logic,
        "plan": payload.plan,
        "note": payload.note,
        "created_at": payload.createdAt,
        "files": [
            "README.md",
            "gladme-project.json",
            "docs/goal.md",
            "docs/logic.md",
            "docs/plan.md",
            "docs/evolution-note.md",
            "docs/evolution-history.json",
            "src/generated_code.py",
        ],
    }

    code_text = payload.code.strip() if payload.code.strip() else (
        "# No generated code was available at export time.\n"
        "# Continue implementation here.\n"
    )

    memory_file = io.BytesIO()

    with zipfile.ZipFile(memory_file, mode="w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(f"{folder_name}/README.md", build_readme(payload))
        zf.writestr(
            f"{folder_name}/gladme-project.json",
            json.dumps(manifest, indent=2, ensure_ascii=False),
        )
        zf.writestr(f"{folder_name}/docs/goal.md", f"# Goal\n\n{payload.goal}\n")
        zf.writestr(f"{folder_name}/docs/logic.md", f"# Logic\n\n{payload.logic}\n")
        zf.writestr(
            f"{folder_name}/docs/plan.md",
            f"# Generated Plan\n\n{payload.plan if payload.plan.strip() else 'No generated plan available.'}\n",
        )
        zf.writestr(
            f"{folder_name}/docs/evolution-note.md",
            f"# Evolution Note\n\n{payload.note}\n",
        )
        zf.writestr(
            f"{folder_name}/docs/evolution-history.json",
            json.dumps(payload.evolutionHistory, indent=2, ensure_ascii=False),
        )
        zf.writestr(f"{folder_name}/src/generated_code.py", code_text)

    memory_file.seek(0)

    filename = f"{folder_name}.zip"
    headers = {
        "Content-Disposition": f'attachment; filename="{filename}"'
    }

    return StreamingResponse(memory_file, media_type="application/zip", headers=headers)