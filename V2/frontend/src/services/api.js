const BASE_URL = "http://localhost:8001";

// ------------------------
// Project APIs
// ------------------------

export const fetchProjects = async () => {
    const res = await fetch(`${BASE_URL}/projects`);
    return res.json();
};

export const createProject = async (title) => {
    const res = await fetch(`${BASE_URL}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
    });
    return res.json();
};

// ------------------------
// Project State APIs
// ------------------------

export const fetchProjectState = async (projectId) => {
    const res = await fetch(`${BASE_URL}/projects/${projectId}/state`);
    return res.json();
};

export const deleteProject = async (projectId) => {
    const res = await fetch(`${BASE_URL}/projects/${projectId}`, {
        method: "DELETE",
    });
    return res.json();
};

export const updateProjectState = async (projectId, data) => {
    await fetch(`${BASE_URL}/projects/${projectId}/state`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
};

// ------------------------
// Activity Log APIs
// ------------------------

export const fetchLogs = async () => {
    const res = await fetch(`${BASE_URL}/activity-log`);
    return res.json();
};

export const createLog = async (log) => {
    await fetch(`${BASE_URL}/activity-log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(log),
    });
};
export const fetchProjectVersions = async (projectId) => {
    const res = await fetch(`${BASE_URL}/projects/${projectId}/versions`);
    return res.json();
};

export const createProjectVersion = async (projectId, data) => {
    const res = await fetch(`${BASE_URL}/projects/${projectId}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    return res.json();
};


export const exportProjectZip = async (projectId) => {
    const response = await fetch(
        `http://localhost:8001/api/projects/${projectId}/export`,
        {
            method: "GET",
        }
    );

    if (!response.ok) {
        throw new Error("Failed to export project");
    }

    const blob = await response.blob();
    return blob;
};


export const verifyProject = async (projectId, payload) => {
    const response = await fetch(`http://localhost:8001/api/projects/${projectId}/verify`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        throw new Error("Failed to verify project");
    }

    return response.json();
};