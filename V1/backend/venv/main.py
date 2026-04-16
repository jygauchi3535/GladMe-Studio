from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class InputData(BaseModel):
    goal: str
    logic: str


@app.post("/plan")
def generate_plan(data: InputData):
    return {
        "plan": f"""
1. Analyze goal:
{data.goal}

2. Interpret logic:
{data.logic}

3. Define modules:
- Goal Manager
- Logic Processor
- Planner Agent
- Coder Agent

4. Assign tasks:
- Planner: roadmap
- Coder: implementation
- Reviewer: validation
"""
    }


@app.post("/code")
def generate_code(data: InputData):
    return {
        "code": f"""
// Generated code based on goal

function main() {{
  console.log("Goal: {data.goal}");
  console.log("Logic: {data.logic}");
}}

main();
"""
    }