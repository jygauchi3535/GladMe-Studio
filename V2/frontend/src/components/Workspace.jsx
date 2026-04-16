import React from "react";
import PhaseIndicator from "./PhaseIndicator";

const Workspace = ({
    currentPhase,
    goal,
    setGoal,
    logic,
    setLogic,
    plan,
    setPlan,
    code,
    setCode,
    evolution,
    setEvolution,
    handleGeneratePlan,
    handleGenerateCode,
    handleVerify,
    handleSaveProjectState,
    handleExport,
}) => {
    return (
        <div className="main-content">
            <div className="top-header-row">
                <div className="page-intro">
                    <h1 className="app-title-left">GladME Studio</h1>
                    <p className="app-description">
                        GladME is a Gautam Lab agentic development method for AI-era software
                        and networked systems. It transforms Goal–Logic intent into
                        structured planning, code generation, verification, and evolutionary development.
                    </p>
                </div>

                <div className="framework-card">
                    <div className="framework-title">GladME Framework</div>
                    <div className="framework-flow">
                        Goal → Logic → Plan → Code → Verify → Evolution
                    </div>
                    <div className="framework-badge">Gautam Lab</div>
                </div>
            </div>

            <div className="phase-panel">
                <PhaseIndicator currentPhase={currentPhase} />
            </div>

            <div className="content-grid">
                {/* LEFT PANEL */}
                <div className="card">
                    <div className="card-header">
                        <h2>Project Definition</h2>
                        <span className="card-badge">Input</span>
                    </div>

                    <div className="section-block">
                        <label className="field-label">Goal</label>
                        <textarea
                            className="section-textarea"
                            value={goal}
                            onChange={(e) => {
                                const newGoal = e.target.value;
                                setGoal(newGoal);

                                if (plan || code) {
                                    setPlan("");
                                    setCode("");
                                }
                            }}
                            rows={5}
                            placeholder="Enter the system goal..."
                        />
                    </div>

                    <div className="section-block">
                        <label className="field-label">Logic</label>
                        <textarea
                            className="section-textarea"
                            value={logic}
                            onChange={(e) => {
                                const newLogic = e.target.value;
                                setLogic(newLogic);

                                if (plan || code) {
                                    setPlan("");
                                    setCode("");
                                }
                            }}
                            rows={5}
                            placeholder="Enter the system logic..."
                        />
                    </div>

                    <div className="section-block">
                        <label className="field-label">Evolution Note</label>
                        <input
                            className="text-input"
                            value={evolution}
                            onChange={(e) => setEvolution(e.target.value)}
                            placeholder="Describe what changed in this version..."
                        />
                    </div>

                    {/* 🔥 WORKFLOW BUTTONS */}
                    <div className="button-row">
                        <button
                            className="action-button purple"
                            onClick={handleGeneratePlan}
                        >
                            Generate Plan
                        </button>

                        <button
                            className="action-button blue"
                            onClick={handleGenerateCode}
                        >
                            Generate Code
                        </button>

                        <button
                            className="action-button green"
                            onClick={handleVerify}
                        >
                            Run Verification
                        </button>

                        <button
                            className="action-button teal"
                            onClick={handleSaveProjectState}
                        >
                            Save as Version
                        </button>

                        <button
                            className="action-button orange"
                            onClick={handleExport}
                        >
                            Export Project ZIP
                        </button>
                    </div>
                </div>

                {/* RIGHT PANEL */}
                <div className="right-column">
                    <div className="card">
                        <div className="card-header">
                            <h2>Agentic Planning</h2>
                            <span className="card-badge">Planner</span>
                        </div>
                        <textarea
                            className="output-box"
                            value={plan}
                            onChange={(e) => setPlan(e.target.value)}
                            rows={12}
                            placeholder="Generated plan will appear here."
                        />
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h2>Generated Code</h2>
                            <span className="card-badge">Coder</span>
                        </div>
                        <textarea
                            className="output-box"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            rows={12}
                            placeholder="Generated code will appear here."
                        />
                    </div>

                    {/* 🔥 NEW VERIFY PANEL (optional but powerful UI improvement) */}
                    <div className="card">
                        <div className="card-header">
                            <h2>Verification Status</h2>
                            <span className="card-badge">Verifier</span>
                        </div>
                        <div className="verification-box">
                            {currentPhase === "Verify"
                                ? "Verification completed. Check logs for details."
                                : "Run verification to validate workflow consistency."}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Workspace;