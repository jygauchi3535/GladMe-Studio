import React, { useState } from "react";

const Sidebar = ({
    activeTab,
    setActiveTab,
    projects,
    selectedProjectId,
    onCreateProject,
    onSelectProject,
    onDeleteProject,
    versions = [],
}) => {
    const [newProjectTitle, setNewProjectTitle] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const filteredProjects = projects.filter((project) =>
        project.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleCreate = () => {
        if (!newProjectTitle.trim()) return;
        onCreateProject(newProjectTitle.trim());
        setNewProjectTitle("");
    };

    const menuItems = [
        { key: "workspace", label: "Dashboard" },
        { key: "architecture", label: "Architecture" },
        { key: "activity", label: "Activity Log" },
        { key: "docs", label: "Documentation" },  //  added this for new menu item
    ];

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">G</div>
                <div>
                    <div className="sidebar-title">GladME Studio</div>
                    <div className="sidebar-subtitle">
                        Agentic Development Workspace
                    </div>
                </div>
            </div>

            <div className="sidebar-project-box">
                <div className="sidebar-section-title">Projects</div>

                <input
                    className="sidebar-input"
                    type="text"
                    value={newProjectTitle}
                    onChange={(e) => setNewProjectTitle(e.target.value)}
                    placeholder="New project title"
                />

                <button className="sidebar-create-button" onClick={handleCreate}>
                    + Create Project
                </button>

                <input
                    className="sidebar-input"
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search project"
                />

                <div className="sidebar-project-list">
                    {filteredProjects.length === 0 ? (
                        <div className="sidebar-empty-text">No projects yet.</div>
                    ) : (
                        filteredProjects.map((project) => (
                            <div
                                key={project.id}
                                className={`sidebar-project-item-wrapper ${selectedProjectId === project.id
                                    ? "sidebar-project-item-active"
                                    : ""
                                    }`}
                            >
                                <button
                                    className="sidebar-project-item"
                                    onClick={() => onSelectProject(project.id)}
                                >
                                    <div className="sidebar-project-title">{project.title}</div>
                                    <div className="sidebar-project-phase">
                                        Phase: {project.currentPhase || "Goal"}
                                    </div>
                                </button>

                                <button
                                    className="sidebar-delete-button"
                                    onClick={() => onDeleteProject(project.id)}
                                    title="Delete project"
                                >
                                    ✕
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="sidebar-menu">
                {menuItems.map((item) => (
                    <button
                        key={item.key}
                        className={`sidebar-menu-button ${activeTab === item.key ? "sidebar-menu-button-active" : ""
                            }`}
                        onClick={() => {
                            if (item.key === "docs") {
                                window.open("/docs.html", "_blank");
                            } else {
                                setActiveTab(item.key);
                            }
                        }}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            <div className="sidebar-section">
                <div className="sidebar-section-title">System Status</div>
                <div className="sidebar-status-box">
                    {selectedProjectId ? "Project Loaded" : "Idle"}
                </div>
            </div>

            <div className="sidebar-section">
                <div className="sidebar-section-title">Evolution History</div>
                <div className="sidebar-history-box">
                    {versions.length === 0 ? (
                        <div>No saved versions yet.</div>
                    ) : (
                        versions.map((version, index) => (
                            <div key={version.id || index}>
                                v{version.versionNumber || versions.length - index} -{" "}
                                {version.currentPhase || "Unknown"}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Sidebar;