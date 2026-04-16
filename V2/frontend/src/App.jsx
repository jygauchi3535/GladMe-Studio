import { useEffect, useState } from "react";
import "./App.css";
import Sidebar from "./components/Sidebar";
import Workspace from "./components/Workspace";
import ArchitectureTable from "./components/ArchitectureTable";
import ActivityLog from "./components/ActivityLog";
import architectureRegistry from "./data/architectureRegistry";
import { exportProjectZip } from "./services/api";

import {
  fetchProjects,
  createProject,
  fetchProjectState,
  updateProjectState,
  fetchLogs,
  createLog,
  deleteProject,
  fetchProjectVersions,
  createProjectVersion,
  verifyProject,
} from "./services/api";

function App() {
  const [activeTab, setActiveTab] = useState("workspace");
  const [currentPhase, setCurrentPhase] = useState("Goal");

  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const [goal, setGoal] = useState("");
  const [logic, setLogic] = useState("");
  const [plan, setPlan] = useState("");
  const [code, setCode] = useState("");
  const [evolution, setEvolution] = useState("");

  const [logs, setLogs] = useState([]);
  const [versions, setVersions] = useState([]);

  useEffect(() => {
    loadProjects();
    loadLogs();
  }, []);

  const loadVersions = async (projectId) => {
    if (!projectId) {
      setVersions([]);
      return;
    }

    try {
      const data = await fetchProjectVersions(projectId);
      setVersions([...data].reverse());
    } catch (error) {
      console.error("Failed to load versions:", error);
      setVersions([]);
    }
  };

  const loadProjects = async () => {
    try {
      const data = await fetchProjects();
      setProjects(data);

      if (data.length > 0) {
        const firstProjectId = data[0].id;
        setSelectedProjectId(firstProjectId);

        await loadVersions(firstProjectId);

        const state = await fetchProjectState(firstProjectId);
        setGoal(state.goal || "");
        setLogic(state.logic || "");
        setPlan(state.plan || "");
        setCode(state.code || "");
        setEvolution(state.evolution || "");
        setCurrentPhase(state.currentPhase || "Goal");
      } else {
        setSelectedProjectId(null);
        setGoal("");
        setLogic("");
        setPlan("");
        setCode("");
        setEvolution("");
        setCurrentPhase("Goal");
        setVersions([]);
      }
    } catch (error) {
      console.error("Failed to load projects:", error);
    }
  };

  const loadLogs = async () => {
    try {
      const data = await fetchLogs();
      setLogs([...data].reverse());
    } catch (error) {
      console.error("Failed to load logs:", error);
    }
  };

  const addLogToBackend = async (action, module, result) => {
    try {
      await createLog({
        time: new Date().toLocaleString(),
        action,
        module,
        result,
      });
      await loadLogs();
    } catch (error) {
      console.error("Failed to save log:", error);
    }
  };

  const createVersionSnapshot = async (phaseOverride = null) => {
    if (!selectedProjectId) return;

    try {
      await createProjectVersion(selectedProjectId, {
        goal,
        logic,
        plan,
        code,
        evolution,
        currentPhase: phaseOverride || currentPhase,
      });

      await loadVersions(selectedProjectId);
    } catch (error) {
      console.error("Failed to create project version:", error);
    }
  };
  const handleSaveProjectState = async () => {
    if (!selectedProjectId) {
      alert("Please create or select a project first.");
      return;
    }

    try {
      const previousState = await fetchProjectState(selectedProjectId);

      let updatedPlan = plan;
      let updatedCode = code;
      let updatedPhase = currentPhase;

      const previousGoal = previousState.goal || "";
      const previousLogic = previousState.logic || "";

      const goalChanged = goal !== previousGoal;
      const logicChanged = logic !== previousLogic;

      if (goalChanged || logicChanged) {
        updatedPlan = "";
        updatedCode = "";
        updatedPhase = "Logic";

        setPlan("");
        setCode("");
        setCurrentPhase("Logic");

        alert("Goal or Logic changed. Existing Plan and Code were reset.");
      }

      await updateProjectState(selectedProjectId, {
        goal,
        logic,
        plan: updatedPlan,
        code: updatedCode,
        evolution,
        currentPhase: updatedPhase,
      });

      setProjects((prev) =>
        prev.map((project) =>
          project.id === selectedProjectId
            ? { ...project, currentPhase: updatedPhase }
            : project
        )
      );

      await createVersionSnapshot(updatedPhase);

      await addLogToBackend("Project state saved", "Workspace", "Success");
      alert("Project state saved successfully.");
    } catch (error) {
      console.error("Failed to save project state:", error);
      alert("Failed to save project state.");
    }
  };

  const onCreateProject = async (title) => {
    try {
      const newProject = await createProject(title);

      setProjects((prev) => [newProject, ...prev]);
      setSelectedProjectId(newProject.id);

      setGoal("");
      setLogic("");
      setPlan("");
      setCode("");
      setEvolution("");
      setCurrentPhase("Goal");
      setVersions([]);
      setActiveTab("workspace");

      await addLogToBackend("Project created", "Sidebar", "Success");
    } catch (error) {
      console.error("Failed to create project:", error);
    }
  };

  const onSelectProject = async (projectId) => {
    try {
      setSelectedProjectId(projectId);

      await loadVersions(projectId);

      const state = await fetchProjectState(projectId);

      setGoal(state.goal || "");
      setLogic(state.logic || "");
      setPlan(state.plan || "");
      setCode(state.code || "");
      setEvolution(state.evolution || "");
      setCurrentPhase(state.currentPhase || "Goal");

      await addLogToBackend("Project selected", "Sidebar", "Success");
    } catch (error) {
      console.error("Failed to select project:", error);
    }
  };

  const onDeleteProject = async (projectId) => {
    const confirmed = window.confirm("Are you sure you want to delete this project?");
    if (!confirmed) return;

    try {
      await deleteProject(projectId);

      const updatedProjects = projects.filter((project) => project.id !== projectId);
      setProjects(updatedProjects);

      if (selectedProjectId === projectId) {
        if (updatedProjects.length > 0) {
          const nextProject = updatedProjects[0];
          setSelectedProjectId(nextProject.id);

          await loadVersions(nextProject.id);

          const state = await fetchProjectState(nextProject.id);
          setGoal(state.goal || "");
          setLogic(state.logic || "");
          setPlan(state.plan || "");
          setCode(state.code || "");
          setEvolution(state.evolution || "");
          setCurrentPhase(state.currentPhase || "Goal");
        } else {
          setSelectedProjectId(null);
          setGoal("");
          setLogic("");
          setPlan("");
          setCode("");
          setEvolution("");
          setCurrentPhase("Goal");
          setVersions([]);
        }
      } else {
        await loadVersions(selectedProjectId);
      }

      await addLogToBackend("Project deleted", "Sidebar", "Success");
    } catch (error) {
      console.error("Failed to delete project:", error);
    }
  };

  const handleGeneratePlan = async () => {
    if (!selectedProjectId) {
      alert("Please create or select a project first.");
      return;
    }



    const generatedPlan = `
1. Analyze Goal
   ${goal}

2. Interpret Logic
   ${logic}

3. Define System Modules
   - Goal Manager
   - Logic Processor
   - Planner Agent
   - Code Generator
   - Reviewer Agent
   - Explainability Module
   - Verification Module

4. Define Frontend and Backend Responsibilities

5. Track Progress and Save Project State

6. Validate workflow consistency before evolution
    `.trim();

    try {
      setPlan(generatedPlan);
      setCurrentPhase("Plan");

      await updateProjectState(selectedProjectId, {
        goal,
        logic,
        plan: generatedPlan,
        code,
        evolution,
        currentPhase: "Plan",
      });

      setProjects((prev) =>
        prev.map((project) =>
          project.id === selectedProjectId
            ? { ...project, currentPhase: "Plan" }
            : project
        )
      );

      await addLogToBackend("Plan generated", "Workspace", "Success");
    } catch (error) {
      console.error("Failed to generate/save plan:", error);
    }
  };

  const handleGenerateCode = async () => {
    if (!selectedProjectId) {
      alert("Please create or select a project first.");
      return;
    }

    if (!goal.trim() || !logic.trim()) {
      alert("Please enter Goal and Logic first.");
      return;
    }

    if (!plan.trim()) {
      alert("Please generate the Plan first.");
      return;
    }

    const generatedCode = `# GladME Auto-Generated Starter Code

# Project Goal:
# ${goal}

# Project Logic:
# ${logic}

def main():
    print("GladME project initialized")
    print("Goal:")
    print("""${goal}""")
    print("Logic:")
    print("""${logic}""")
    print("Plan:")
    print("""${plan}""")

if __name__ == "__main__":
    main()
`;

    try {
      setCode(generatedCode);
      setCurrentPhase("Code");

      await updateProjectState(selectedProjectId, {
        goal,
        logic,
        plan,
        code: generatedCode,
        evolution,
        currentPhase: "Code",
      });

      setProjects((prev) =>
        prev.map((project) =>
          project.id === selectedProjectId
            ? { ...project, currentPhase: "Code" }
            : project
        )
      );

      await addLogToBackend("Code generated", "Workspace", "Success");
    } catch (error) {
      console.error("Failed to generate/save code:", error);
    }
  };

  const handleExport = async () => {
    if (!selectedProjectId) {
      alert("Select a project first.");
      return;
    }

    try {
      const blob = await exportProjectZip(selectedProjectId);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `project_${selectedProjectId}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      await addLogToBackend("Project exported", "Exporter", "Success");
    } catch (error) {
      console.error("Export failed:", error);
      alert("Export failed.");
    }
  };

  const handleVerify = async () => {
    if (!selectedProjectId) {
      alert("Please create or select a project first.");
      return;
    }

    try {
      const result = await verifyProject(selectedProjectId, {
        goal,
        logic,
        plan,
        code,
      });

      setCurrentPhase("Verify");

      await updateProjectState(selectedProjectId, {
        goal,
        logic,
        plan,
        code,
        evolution,
        currentPhase: "Verify",
      });

      setProjects((prev) =>
        prev.map((project) =>
          project.id === selectedProjectId
            ? { ...project, currentPhase: "Verify" }
            : project
        )
      );

      await addLogToBackend(
        "Verification executed",
        "Verifier",
        result.status
      );

      const issuesText =
        result.issues.length > 0
          ? result.issues.join("\n")
          : "No issues found.";

      alert(
        `Verification Result: ${result.status}\n\nIssues:\n${issuesText}\n\nRecommendation:\n${result.recommendation}`
      );
    } catch (error) {
      console.error("Verification failed:", error);
      alert("Verification failed.");
    }
  };

  return (
    <div className="shell-layout">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        projects={projects}
        selectedProjectId={selectedProjectId}
        onCreateProject={onCreateProject}
        onSelectProject={onSelectProject}
        onDeleteProject={onDeleteProject}
        versions={versions}
      />

      <div className="shell-main">
        {activeTab === "workspace" && (
          <Workspace
            currentPhase={currentPhase}
            goal={goal}
            setGoal={setGoal}
            logic={logic}
            setLogic={setLogic}
            plan={plan}
            setPlan={setPlan}
            code={code}
            setCode={setCode}
            evolution={evolution}
            setEvolution={setEvolution}
            handleGeneratePlan={handleGeneratePlan}
            handleGenerateCode={handleGenerateCode}
            handleVerify={handleVerify}
            handleSaveProjectState={handleSaveProjectState}
            handleExport={handleExport}
          />
        )}

        {activeTab === "architecture" && (
          <div className="tab-page">
            <h1 className="page-title">Architecture</h1>
            <ArchitectureTable data={architectureRegistry} />
          </div>
        )}

        {activeTab === "activity" && (
          <div className="tab-page">
            <h1 className="page-title">Activity Log</h1>
            <ActivityLog logs={logs} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;