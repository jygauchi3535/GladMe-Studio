from app.core.prompt_loader import load_master_instructions, load_planner_prompt


class PlannerAgent:
    def __init__(self):
        self.master_instructions = load_master_instructions()
        self.planner_prompt = load_planner_prompt()

    def run(self, goal: str, logic: str) -> str:
        if not goal or not logic:
            raise ValueError("Goal and Logic are required")

        plan = f"""
### Goal Interpretation
This system aims to:
{goal}

### Logic Interpretation
The system workflow is:
{logic}

### Module Definition
- Goal Manager
- Logic Processor
- Planner Agent
- Coder Agent
- Reviewer Agent
- Monitoring Module
- Evolution Module

### Architecture Layers
- User Interaction Layer
- Workflow Orchestration Layer
- Agent Layer
- Workspace / Execution Layer
- Data / Observability Layer

### Agent Assignment
- Planner Agent: create roadmap and architecture decomposition
- Coder Agent: generate implementation files and modules
- Reviewer Agent: validate consistency and code quality
- Monitor Agent: track logs, execution status, and metrics
- Evolution Agent: suggest refinements and next development steps

### Development Roadmap
1. Finalize project specification from goal and logic
2. Create backend API structure
3. Create frontend project panels
4. Connect frontend to backend endpoints
5. Add code generation capability
6. Add monitoring and evolution features
"""
        return plan