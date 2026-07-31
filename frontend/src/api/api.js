const API_BASE_URL = "http://localhost:8080/api";


const apiRequest = async (url, options = {}) => {

    const token = localStorage.getItem("token");


    const response = await fetch(
        `${API_BASE_URL}${url}`,
        {
            ...options,

            headers: {
                "Content-Type": "application/json",

                Authorization: `Bearer ${token}`,

                ...options.headers
            }
        }
    );


    return response.json();

};



export const getProjects = () =>
    apiRequest("/projects");


export const getSkills = () =>
    apiRequest("/skills");


export const getExperience = () =>
    apiRequest("/experience");


export const getMessages = () =>
    apiRequest("/contact");


// required for login.js
export default API_BASE_URL;

// PROJECT CRUD

export async function addProject(project) {
    const response = await fetch("http://localhost:8080/api/projects", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(project)
    });

    return response.json();
}

export async function updateProject(id, project) {
    const response = await fetch(`http://localhost:8080/api/projects/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(project)
    });

    return response.json();
}

export async function deleteProject(id) {
    await fetch(`http://localhost:8080/api/projects/${id}`, {
        method: "DELETE"
    });
}