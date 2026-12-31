import { resolveApiBaseUrl } from "./apiBaseUrl.js";

const environment = import.meta.env ?? {};
const API_BASE_URL = resolveApiBaseUrl({
    MODE: environment.MODE,
    PROD: environment.PROD,
    VITE_API_BASE_URL: environment.VITE_API_BASE_URL
});

export function getApiErrorMessage(error, fallback) {
    if (error?.status === 400) {
        return error.message || "Please check the submitted fields.";
    }

    if (error?.status === 401) {
        return "Your session has expired. Please log in again.";
    }

    if (error?.status === 403) {
        return "You do not have permission to perform this action.";
    }

    if (error?.status === 404) {
        return "The requested resource was not found.";
    }

    if (error?.status === 429) {
        return "Too many requests. Please wait and try again.";
    }

    if (error?.status >= 500) {
        return "The server is unavailable. Please try again.";
    }

    return error?.message || fallback;
}


const apiRequest = async (url, options = {}) => {

    const token = localStorage.getItem("token");
    const headers = {
        "Content-Type": "application/json",
        ...options.headers
    };

    if (typeof token === "string" && token.trim()) {
        headers.Authorization = `Bearer ${token.trim()}`;
    }


    const response = await fetch(
        `${API_BASE_URL}${url}`,
        {
            ...options,

            headers
        }
    );


    const contentType = response.headers.get("content-type");
    const isJson = contentType?.includes("application/json");
    const data = isJson ? await response.json() : await response.text();

    if (!response.ok) {
        const error = new Error(
            (isJson ? data.message : data) ||
            `Request failed with status ${response.status}`
        );
        error.status = response.status;
        throw error;
    }

    return data;

};



export const getProjects = () =>
    apiRequest("/projects");


export const getSkills = () =>
    apiRequest("/skills");


export const getExperience = () =>
    apiRequest("/experience");


export const getMessages = () =>
    apiRequest("/contact");

export const sendMessage = (message) =>
    apiRequest("/contact", {
        method: "POST",
        body: JSON.stringify(message)
    });


// required for login.js
export default API_BASE_URL;

// PROJECT CRUD

export async function addProject(project) {
    return apiRequest("/projects", {
        method: "POST",
        body: JSON.stringify(project)
    });
}

export async function updateProject(id, project) {
    return apiRequest(`/projects/${id}`, {
        method: "PUT",
        body: JSON.stringify(project)
    });
}

export async function deleteProject(id) {
    await apiRequest(`/projects/${id}`, {
        method: "DELETE"
    });
}

// SKILL CRUD

export async function addSkill(skill) {
    return apiRequest("/skills", {
        method: "POST",
        body: JSON.stringify(skill)
    });
}

export async function updateSkill(id, skill) {
    return apiRequest(`/skills/${id}`, {
        method: "PUT",
        body: JSON.stringify(skill)
    });
}

export async function deleteSkill(id) {
    await apiRequest(`/skills/${id}`, {
        method: "DELETE"
    });
}

// EXPERIENCE CRUD

export async function addExperience(experience) {
    return apiRequest("/experience", {
        method: "POST",
        body: JSON.stringify(experience)
    });
}

export async function updateExperience(id, experience) {
    return apiRequest(`/experience/${id}`, {
        method: "PUT",
        body: JSON.stringify(experience)
    });
}

export async function deleteExperience(id) {
    await apiRequest(`/experience/${id}`, {
        method: "DELETE"
    });
}

// CONTACT MESSAGE DELETE (admin)
export async function deleteMessage(id) {
    await apiRequest(`/contact/${id}`, {
        method: "DELETE"
    });
}
