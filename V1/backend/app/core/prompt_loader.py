from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[3]
PROMPT_BASE_PATH = BASE_DIR / "prompts"


def load_prompt(file_path: str) -> str:
    full_path = PROMPT_BASE_PATH / file_path

    if not full_path.exists():
        raise FileNotFoundError(f"Prompt not found: {full_path}")

    return full_path.read_text(encoding="utf-8")


def load_master_instructions():
    return load_prompt("system/master_instructions.md")


def load_planner_prompt():
    return load_prompt("agents/planner_agent.md")


def load_coder_prompt():
    return load_prompt("agents/coder_agent.md")