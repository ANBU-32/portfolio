const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api")
    .replace(/\/$/, "");


const apiRequest = async (url, options = {}, requiresAdmin = false) => {
    const token = requiresAdmin ? sessionStorage.getItem("token") : null;
    const response = await fetch(
        `${API_BASE_URL}${url}`,
        {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
                ...options.headers
            }
        }
    );

    const text = response.status === 204 ? "" : await response.text();
    let body = null;
    if (text) {
        try {
            body = JSON.parse(text);
        } catch {
            body = text;
        }
    }
    if (!response.ok) {
        if (response.status === 401 && requiresAdmin) {
            sessionStorage.removeItem("token");
            if (window.location.hash.startsWith("#admin/")
                    && window.location.hash !== "#admin/login") {
                window.location.hash = "#admin/login";
            }
        }
        const message = typeof body === "string" ? body : body?.detail || body?.message;
        const error = new Error(message || `Request failed (${response.status}).`);
        error.status = response.status;
        throw error;
    }
    return body;
};



export const getProjects = () =>
    apiRequest("/projects");


export const getSkills = () =>
    apiRequest("/skills");


export const getExperience = () =>
    apiRequest("/experience");


export const getMessages = () =>
    apiRequest("/contact", {}, true);

export const submitContact = (contact) =>
    apiRequest("/contact", {
        method: "POST",
        body: JSON.stringify(contact)
    });


// required for login.js
export default API_BASE_URL;

// PROJECT CRUD

export async function addProject(project) {
    return apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify(project)
    }, true);
}

export async function updateProject(id, project) {
    return apiRequest(`/projects/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify(project)
    }, true);
}

export async function deleteProject(id) {
    return apiRequest(`/projects/${encodeURIComponent(id)}`, {
        method: "DELETE"
    }, true);
}

export const addSkill = (skill) => apiRequest("/skills", {
    method: "POST",
    body: JSON.stringify(skill)
}, true);

export const updateSkill = (id, skill) => apiRequest(`/skills/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(skill)
}, true);

export const deleteSkill = (id) => apiRequest(`/skills/${encodeURIComponent(id)}`, {
    method: "DELETE"
}, true);

export const addExperience = (experience) => apiRequest("/experience", {
    method: "POST",
    body: JSON.stringify(experience)
}, true);

export const updateExperience = (id, experience) => apiRequest(`/experience/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(experience)
}, true);

export const deleteExperience = (id) => apiRequest(`/experience/${encodeURIComponent(id)}`, {
    method: "DELETE"
}, true);

export const deleteMessage = (id) => apiRequest(`/contact/${encodeURIComponent(id)}`, {
    method: "DELETE"
}, true);