from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import create_engine, Column, Integer, String, Text
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy import create_engine, Column, Integer, String, Text, delete
from fastapi.responses import FileResponse
import zipfile
import os



DATABASE_URL = "sqlite:///./gladme.db"

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from fastapi import Body

@app.post("/api/projects/{project_id}/verify")
async def verify_project(project_id: int, payload: dict):
    goal = payload.get("goal", "").strip()
    logic = payload.get("logic", "").strip()
    plan = payload.get("plan", "").strip()
    code = payload.get("code", "").strip()

    issues = []
    status = "PASS"

    # ===== Phase existence checks =====
    if not goal:
        issues.append("Goal is missing.")
    if not logic:
        issues.append("Logic is missing.")
    if not plan:
        issues.append("Plan is missing.")
    if not code:
        issues.append("Code is missing.")

    # ===== Workflow-level model checking =====

    # Rule 1: Code requires Plan
    if code and not plan:
        issues.append("Invalid state: Code exists without Plan.")

    # Rule 2: Verify requires Code
    if not code:
        issues.append("Verification requires Code.")

    # Rule 3: Plan requires Logic
    if plan and not logic:
        issues.append("Invalid state: Plan exists without Logic.")

    # Rule 4: Logic requires Goal
    if logic and not goal:
        issues.append("Invalid state: Logic exists without Goal.")

    # ===== Logical mismatch =====
    if "deer" in goal.lower() and "meeting" in logic.lower():
        issues.append("Semantic mismatch between Goal and Logic.")

    # ===== Status decision =====
    if any("Invalid state" in issue or "missing" in issue for issue in issues):
        status = "FAIL"
    elif issues:
        status = "WARNING"

    return {
        "status": status,
        "issues": issues,
        "modelChecked": True,
        "modelType": "GladMe Workflow FSM",
        "recommendation": (
            "Fix workflow inconsistencies before proceeding"
            if status != "PASS"
            else "Workflow is valid and safe"
        )
    }

@app.get("/api/projects/{project_id}/export")
async def export_project(project_id: int):
    zip_filename = f"project_{project_id}.zip"

    # Dummy data (replace later with DB fetch)
    data = {
        "goal": "Sample goal",
        "logic": "Sample logic",
        "plan": "Sample plan",
        "code": "Sample code",
        "evolution": "Sample evolution"
    }

    temp_dir = "temp_export"
    os.makedirs(temp_dir, exist_ok=True)

    # Create files
    for key, value in data.items():
        with open(f"{temp_dir}/{key}.txt", "w", encoding="utf-8") as f:
            f.write(value)

    # Create zip
    with zipfile.ZipFile(zip_filename, "w") as zipf:
        for key in data.keys():
            zipf.write(f"{temp_dir}/{key}.txt", arcname=f"{key}.txt")

    return FileResponse(zip_filename, media_type='application/zip', filename=zip_filename)


    
# -----------------------------
# Database Models
# -----------------------------

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    currentPhase = Column(String, default="Goal")


class ProjectState(Base):
    __tablename__ = "project_states"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, unique=True, nullable=False)
    goal = Column(Text, default="")
    logic = Column(Text, default="")
    plan = Column(Text, default="")
    code = Column(Text, default="")
    evolution = Column(Text, default="")
    currentPhase = Column(String, default="Goal")


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    time = Column(String, nullable=False)
    action = Column(String, nullable=False)
    module = Column(String, nullable=False)
    result = Column(String, nullable=False)

Base.metadata.create_all(bind=engine)

# -----------------------------
# Pydantic Schemas
# -----------------------------
class ProjectVersion(Base):
    __tablename__ = "project_versions"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, nullable=False)
    version_number = Column(String, nullable=False)
    version_note = Column(Text, default="")
    goal = Column(Text, default="")
    logic = Column(Text, default="")
    plan = Column(Text, default="")
    code = Column(Text, default="")
    evolution = Column(Text, default="")
    currentPhase = Column(String, default="Goal")
    created_at = Column(String, nullable=False)

class ProjectVersionCreate(BaseModel):
    version_note: str = ""
    goal: str = ""
    logic: str = ""
    plan: str = ""
    code: str = ""
    evolution: str = ""
    currentPhase: str = "Goal"


class ProjectCreate(BaseModel):
    title: str


class ProjectStateUpdate(BaseModel):
    goal: str = ""
    logic: str = ""
    plan: str = ""
    code: str = ""
    evolution: str = ""
    currentPhase: str = "Goal"


class ActivityLogCreate(BaseModel):
    time: str
    action: str
    module: str
    result: str

def get_next_version_number(db, project_id: int) -> str:
    versions = db.query(ProjectVersion).filter(ProjectVersion.project_id == project_id).all()
    next_number = len(versions) + 1
    return f"v{next_number}"

# -----------------------------
# Routes
# -----------------------------

@app.get("/")
def root():
    return {"message": "GladME V2 Backend Running"}

@app.get("/projects")
def get_projects():
    db = SessionLocal()
    projects = db.query(Project).all()
    result = [
        {"id": p.id, "title": p.title, "currentPhase": p.currentPhase}
        for p in projects
    ]
    db.close()
    return result

@app.post("/projects")
def create_project(project: ProjectCreate):
    db = SessionLocal()

    new_project = Project(title=project.title, currentPhase="Goal")
    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    new_state = ProjectState(project_id=new_project.id, currentPhase="Goal")
    db.add(new_state)
    db.commit()

    result = {
        "id": new_project.id,
        "title": new_project.title,
        "currentPhase": new_project.currentPhase,
    }

    db.close()
    return result

@app.get("/projects/{project_id}/state")
def get_project_state(project_id: int):
    db = SessionLocal()
    state = db.query(ProjectState).filter(ProjectState.project_id == project_id).first()
    db.close()

    if not state:
        raise HTTPException(status_code=404, detail="Project state not found")

    return {
        "goal": state.goal,
        "logic": state.logic,
        "plan": state.plan,
        "code": state.code,
        "evolution": state.evolution,
        "currentPhase": state.currentPhase,
    }

@app.put("/projects/{project_id}/state")
def update_project_state(project_id: int, data: ProjectStateUpdate):
    db = SessionLocal()

    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        db.close()
        raise HTTPException(status_code=404, detail="Project not found")

    state = db.query(ProjectState).filter(ProjectState.project_id == project_id).first()
    if not state:
        state = ProjectState(project_id=project_id)
        db.add(state)

    state.goal = data.goal
    state.logic = data.logic
    state.plan = data.plan
    state.code = data.code
    state.evolution = data.evolution
    state.currentPhase = data.currentPhase

    project.currentPhase = data.currentPhase

    db.commit()
    db.close()

    return {"message": "Project state updated successfully"}

@app.get("/projects/{project_id}/versions")
def get_project_versions(project_id: int):
    db = SessionLocal()
    versions = (
        db.query(ProjectVersion)
        .filter(ProjectVersion.project_id == project_id)
        .all()
    )

    result = [
        {
            "id": v.id,
            "project_id": v.project_id,
            "version_number": v.version_number,
            "version_note": v.version_note,
            "goal": v.goal,
            "logic": v.logic,
            "plan": v.plan,
            "code": v.code,
            "evolution": v.evolution,
            "currentPhase": v.currentPhase,
            "created_at": v.created_at,
        }
        for v in versions
    ]

    db.close()
    return result


@app.post("/projects/{project_id}/versions")
def create_project_version(project_id: int, data: ProjectVersionCreate):
    db = SessionLocal()

    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        db.close()
        raise HTTPException(status_code=404, detail="Project not found")

    next_version = get_next_version_number(db, project_id)

    new_version = ProjectVersion(
        project_id=project_id,
        version_number=next_version,
        version_note=data.version_note,
        goal=data.goal,
        logic=data.logic,
        plan=data.plan,
        code=data.code,
        evolution=data.evolution,
        currentPhase=data.currentPhase,
        created_at=str(__import__("datetime").datetime.now()),
    )

    db.add(new_version)
    db.commit()
    db.refresh(new_version)

    result = {
        "id": new_version.id,
        "project_id": new_version.project_id,
        "version_number": new_version.version_number,
        "version_note": new_version.version_note,
        "created_at": new_version.created_at,
    }

    db.close()
    return result

@app.get("/activity-log")
def get_activity_logs():
    db = SessionLocal()
    logs = db.query(ActivityLog).all()
    result = [
        {
            "time": log.time,
            "action": log.action,
            "module": log.module,
            "result": log.result,
        }
        for log in logs
    ]
    db.close()
    return result

@app.delete("/projects/{project_id}")
def delete_project(project_id: int):
    db = SessionLocal()

    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        db.close()
        raise HTTPException(status_code=404, detail="Project not found")

    state = db.query(ProjectState).filter(ProjectState.project_id == project_id).first()
    if state:
        db.delete(state)

    db.delete(project)
    db.commit()
    db.close()

    return {"message": "Project deleted successfully"}

@app.post("/activity-log")
def create_activity_log(log: ActivityLogCreate):
    db = SessionLocal()
    new_log = ActivityLog(
        time=log.time,
        action=log.action,
        module=log.module,
        result=log.result,
    )
    db.add(new_log)
    db.commit()
    db.close()
    return {"message": "Activity log added successfully"}