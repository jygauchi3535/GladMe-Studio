import { useEffect, useMemo, useState } from "react";
import "./App.css";

const STORAGE_KEY = "gladme_evolution_history_v1";

function makeVersionTitle(goal, version) {
  const trimmed = goal.trim();
  if (!trimmed) return `Version ${version}`;
  const shortTitle = trimmed.length > 42 ? `${trimmed.slice(0, 42)}...` : trimmed;
  return `V${version}: ${shortTitle}`;
}

function extractProjectTitle(goal, version) {
  const trimmed = goal.trim();
  if (!trimmed) return `GladME Project V${version}`;
  return trimmed.length > 60 ? trimmed.slice(0, 60) : trimmed;
}

export default function App() {
  const [goal, setGoal] = useState("");
  const [logic, setLogic] = useState("");
  const [plan, setPlan] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("Idle");
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [loadingCode, setLoadingCode] = useState(false);
  const [loadingExport, setLoadingExport] = useState(false);
  const [error, setError] = useState("");
  const [changeNote, setChangeNote] = useState("");
  const [history, setHistory] = useState([]);
  const [selectedVersionId, setSelectedVersionId] = useState(null);

  const isGoalReady = goal.trim().length > 0;
  const isLogicReady = logic.trim().length > 0;
  const isPlanReady = plan.trim().length > 0;
  const isCodeReady = code.trim().length > 0;
  const isEvolutionReady = history.length > 0;

  const BACKEND_URL = "http://127.0.0.1:8000";
  const PLAN_ENDPOINT = `${BACKEND_URL}/plan`;
  const CODE_ENDPOINT = `${BACKEND_URL}/code`; // change if needed
  const EXPORT_ENDPOINT = `${BACKEND_URL}/export-project`;

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setHistory(parsed);
        }
      } catch (e) {
        console.error("Failed to parse saved history:", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const nextVersionNumber = useMemo(() => {
    if (history.length === 0) return 1;
    return Math.max(...history.map((item) => item.version)) + 1;
  }, [history]);

  const selectedVersion =
    history.find((item) => item.id === selectedVersionId) || null;

  const generatePlan = async () => {
    if (!goal.trim() || !logic.trim()) {
      alert("Please enter Goal and Logic first");
      return;
    }

    setLoadingPlan(true);
    setError("");
    setStatus("Generating plan...");

    try {
      const res = await fetch(PLAN_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ goal, logic }),
      });

      if (!res.ok) {
        throw new Error(`Plan request failed: ${res.status}`);
      }

      const data = await res.json();
      setPlan(data.plan || "No plan returned.");
      setStatus("Plan generated successfully");
    } catch (err) {
      console.error(err);
      setError("Failed to connect to backend or generate plan.");
      setStatus("Plan generation failed");
    } finally {
      setLoadingPlan(false);
    }
  };

  const generateCode = async () => {
    if (!goal.trim() || !logic.trim()) {
      alert("Please enter Goal and Logic first");
      return;
    }

    setLoadingCode(true);
    setError("");
    setStatus("Generating code...");

    try {
      const res = await fetch(CODE_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ goal, logic, plan }),
      });

      if (!res.ok) {
        throw new Error(`Code request failed: ${res.status}`);
      }

      const data = await res.json();
      setCode(data.code || "No code returned.");
      setStatus("Code generated successfully");
    } catch (err) {
      console.error(err);
      setError(
        "Failed to connect to backend or generate code. If your backend route is not /code, update CODE_ENDPOINT in App.jsx."
      );
      setStatus("Code generation failed");
    } finally {
      setLoadingCode(false);
    }
  };

  const saveAsVersion = () => {
    if (!goal.trim() && !logic.trim() && !plan.trim() && !code.trim()) {
      alert("There is nothing to save yet.");
      return null;
    }

    const version = nextVersionNumber;
    const newItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      version,
      title: makeVersionTitle(goal, version),
      projectTitle: extractProjectTitle(goal, version),
      goal,
      logic,
      plan,
      code,
      note: changeNote.trim() || "No note provided",
      createdAt: new Date().toLocaleString(),
    };

    const updated = [newItem, ...history];
    setHistory(updated);
    setSelectedVersionId(newItem.id);
    setStatus(`Saved as Version ${version}`);
    setChangeNote("");

    return newItem;
  };

  const ensureVersionForExport = () => {
    if (selectedVersion) {
      return selectedVersion;
    }

    if (!goal.trim() && !logic.trim() && !plan.trim() && !code.trim()) {
      alert("There is nothing to export yet.");
      return null;
    }

    const autoSaved = saveAsVersion();
    return autoSaved;
  };

  const exportProjectAsZip = async () => {
    const item = ensureVersionForExport();
    if (!item) return;

    setLoadingExport(true);
    setError("");
    setStatus(`Exporting Version ${item.version}...`);

    try {
      const res = await fetch(EXPORT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectTitle: item.projectTitle || item.title,
          goal: item.goal,
          logic: item.logic,
          plan: item.plan,
          code: item.code,
          note: item.note,
          version: item.version,
          createdAt: item.createdAt,
          evolutionHistory: history,
        }),
      });

      if (!res.ok) {
        throw new Error(`Export request failed: ${res.status}`);
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `${(item.projectTitle || "gladme-project")
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")}-v${item.version}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
      setStatus(`Version ${item.version} exported successfully`);
    } catch (err) {
      console.error(err);
      setError("Failed to export project ZIP.");
      setStatus("Export failed");
    } finally {
      setLoadingExport(false);
    }
  };

  const loadVersion = (item) => {
    setGoal(item.goal || "");
    setLogic(item.logic || "");
    setPlan(item.plan || "");
    setCode(item.code || "");
    setSelectedVersionId(item.id);
    setStatus(`Loaded Version ${item.version}`);
    setError("");
  };

  const deleteVersion = (id) => {
    const ok = window.confirm("Delete this saved version?");
    if (!ok) return;

    const updated = history.filter((item) => item.id !== id);
    setHistory(updated);

    if (selectedVersionId === id) {
      setSelectedVersionId(null);
    }

    setStatus("Version deleted");
  };

  const clearAll = () => {
    setGoal("");
    setLogic("");
    setPlan("");
    setCode("");
    setError("");
    setStatus("Idle");
    setChangeNote("");
    setSelectedVersionId(null);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-badge">G</div>
          <div>
            <h2>GladME Studio</h2>
            <p>Agentic Development Workspace</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button className="nav-item active">Dashboard</button>
          <button className="nav-item">Planner</button>
          <button className="nav-item">Coder</button>
          <button className="nav-item">Monitor</button>
          <button className="nav-item">Evolution</button>
        </nav>

        <div className="sidebar-status">
          <h3>System Status</h3>
          <p>{status}</p>
        </div>

        <div className="evolution-sidebar-box">
          <div className="evolution-sidebar-header">
            <h3>Evolution History</h3>
            <span className="history-count">{history.length}</span>
          </div>

          <div className="evolution-list">
            {history.length === 0 ? (
              <p className="empty-history">No saved versions yet.</p>
            ) : (
              history.map((item) => (
                <div
                  key={item.id}
                  className={`history-card ${selectedVersionId === item.id ? "history-card-selected" : ""
                    }`}
                >
                  <button
                    className="history-main"
                    onClick={() => loadVersion(item)}
                    title="Load this version"
                  >
                    <div className="history-version">Version {item.version}</div>
                    <div className="history-title">{item.title}</div>
                    <div className="history-date">{item.createdAt}</div>
                    <div className="history-note">{item.note}</div>
                  </button>

                  <button
                    className="history-delete"
                    onClick={() => deleteVersion(item.id)}
                    title="Delete this version"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <div className="page-header-left">
            <h1>GladME Studio</h1>
            <p className="subtitle">
              GladME is a Gautam Lab agentic development method for AI-era software and
              networked systems. It transforms Goal–Logic intent into structured
              planning, code generation, and evolutionary development—making
              development more intuitive, less stressful, and genuinely “Glad.”
            </p>
          </div>

          <div className="header-framework-card">
            <div className="header-framework-title">GladME Framework</div>
            <div className="header-framework-flow">
              Goal → Logic → Plan → Code → Evolution
            </div>
            <div className="header-framework-badge">Gautam Lab</div>
          </div>
        </header>

        <section className="workflow-strip">
          <div className={`workflow-card ${isGoalReady ? "phase-done" : "phase-pending"}`}>
            1. Goal Input
          </div>

          <div className={`workflow-card ${isLogicReady ? "phase-done" : "phase-pending"}`}>
            2. Logic Input
          </div>

          <div className={`workflow-card ${isPlanReady ? "phase-done" : "phase-pending"}`}>
            3. Plan Generation
          </div>

          <div className={`workflow-card ${isCodeReady ? "phase-done" : "phase-pending"}`}>
            4. Code Generation
          </div>

          <div className="workflow-card phase-monitor">
            5. Monitoring
          </div>

          <div className={`workflow-card ${isEvolutionReady ? "phase-done evolution-step" : "phase-pending evolution-step"}`}>
            6. Evolution
          </div>
        </section>

        {error && <div className="error-banner">{error}</div>}

        <div className="content-grid">
          <section className="panel input-panel">
            <div className="panel-header">
              <h3>Project Definition</h3>
              <span className="panel-tag">Input</span>
            </div>

            <label className="field-label">Goal</label>
            <textarea
              className="text-area"
              rows="5"
              placeholder="Enter the system goal..."
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
            />

            <label className="field-label">Logic</label>
            <textarea
              className="text-area"
              rows="7"
              placeholder="Enter the system logic..."
              value={logic}
              onChange={(e) => setLogic(e.target.value)}
            />

            <label className="field-label">Evolution Note</label>
            <input
              className="text-input"
              type="text"
              placeholder="Describe what changed in this version..."
              value={changeNote}
              onChange={(e) => setChangeNote(e.target.value)}
            />

            <div className="button-row">
              <button
                className="primary-btn"
                onClick={generatePlan}
                disabled={loadingPlan}
              >
                {loadingPlan ? "Generating Plan..." : "Generate Plan"}
              </button>

              <button
                className="primary-btn"
                onClick={generateCode}
                disabled={loadingCode}
              >
                {loadingCode ? "Generating Code..." : "Generate Code"}
              </button>

              <button className="evolution-btn" onClick={saveAsVersion}>
                Save as Version
              </button>

              <button
                className="export-btn"
                onClick={exportProjectAsZip}
                disabled={loadingExport}
              >
                {loadingExport ? "Exporting ZIP..." : "Export Project ZIP"}
              </button>
            </div>
          </section>

          <section className="panel right-panel">
            <div className="panel-block">
              <div className="panel-header">
                <h3>Agentic Planning</h3>
                <span className="panel-tag">Planner</span>
              </div>
              <div className="output-box">
                <pre>{plan || "Generated plan will appear here."}</pre>
              </div>
            </div>

            <div className="panel-block">
              <div className="panel-header">
                <h3>Generated Code</h3>
                <span className="panel-tag">Coder</span>
              </div>
              <div className="output-box code-box">
                <pre>{code || "Generated code will appear here."}</pre>
              </div>
            </div>

            <div className="panel-block">
              <div className="panel-header">
                <h3>Evolution Summary</h3>
                <span className="panel-tag">History</span>
              </div>
              <div className="evolution-summary-box">
                {history.length === 0 ? (
                  <p>No versions saved yet. Generate plan/code and save the workspace as a version.</p>
                ) : (
                  <>
                    <p>
                      Total Versions: <strong>{history.length}</strong>
                    </p>
                    <p>
                      Latest Version: <strong>V{history[0].version}</strong>
                    </p>
                    <p>
                      Latest Note: <strong>{history[0].note}</strong>
                    </p>
                    <p>
                      Selected:{" "}
                      <strong>
                        {selectedVersion ? `V${selectedVersion.version}` : "None"}
                      </strong>
                    </p>
                  </>
                )}
              </div>
            </div>
          </section>
        </div>

        <footer className="page-footer">
          <p>GladME Studio Prototype • Planner / Coder / Monitor / Evolution Workspace</p>
        </footer>
      </main>
    </div>
  );
}