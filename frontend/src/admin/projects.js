import {
    getProjects,
    addProject,
    updateProject,
    deleteProject
} from "../api/api.js";
import { escapeHtml, safeImageUrl } from "../scripts/html.js";

import "./admin.css";

export async function ProjectsPage() {

    const app = document.querySelector("#app");

    let projects;
    try {
        projects = await getProjects();
        if (!Array.isArray(projects)) {
            throw new Error("The projects API returned an invalid response.");
        }
    } catch (error) {
        console.error("Unable to load projects:", error);
        app.innerHTML = `<div class="dashboard"><p role="alert">Unable to load projects. Please check the server and try again.</p></div>`;
        return;
    }

    app.innerHTML = `

    <div class="dashboard">

        <header class="admin-header">

            <h1>Projects Management</h1>

            <div>

                <button id="newProject" class="primary-btn">
                    + Add Project
                </button>

                <button id="back" class="secondary-btn">
                    Dashboard
                </button>

            </div>

        </header>


        <div class="admin-grid">

            ${projects.map(project => `

                <div class="admin-card">

                    <img
                        src="${escapeHtml(safeImageUrl(project.image))}"
                        alt="${escapeHtml(project.title)}"
                    >

                    <h2>${escapeHtml(project.title)}</h2>

                    <p>${escapeHtml(project.description)}</p>

                    <p>

                        <strong>Tech:</strong>

                        ${escapeHtml(project.technologies)}

                    </p>

                    <p>

                        <strong>Featured:</strong>

                        ${project.featured ? "Yes" : "No"}

                    </p>

                    <div class="actions">

                        <button
                            class="edit-btn"
                            data-id="${escapeHtml(project.id)}"
                        >
                            Edit
                        </button>

                        <button
                            class="delete-btn"
                            data-id="${escapeHtml(project.id)}"
                        >
                            Delete
                        </button>

                    </div>

                </div>

            `).join("")}

        </div>



        <div id="projectModal" class="modal hidden">

            <div class="modal-content">

                <h2 id="modalTitle">
                    Add Project
                </h2>

                <input
                    id="title"
                    placeholder="Project Title"
                    maxlength="150"
                    required
                >

                <textarea
                    id="description"
                    placeholder="Description"
                    maxlength="2000"
                    required
                ></textarea>

                <input
                    id="image"
                    placeholder="Image URL"
                    maxlength="2048"
                >

                <input
                    id="githubUrl"
                    placeholder="GitHub URL"
                    maxlength="2048"
                >

                <input
                    id="liveUrl"
                    placeholder="Live URL"
                    maxlength="2048"
                >

                <input
                    id="technologies"
                    placeholder="Technologies"
                    maxlength="500"
                >

                <label>

                    <input
                        id="featured"
                        type="checkbox"
                    >

                    Featured Project

                </label>

                <div class="actions">

                    <button
                        id="saveProject"
                        class="primary-btn"
                    >
                        Save
                    </button>

                    <button
                        id="cancelProject"
                        class="secondary-btn"
                    >
                        Cancel
                    </button>

                </div>

                <p id="projectStatus" role="status" aria-live="polite"></p>

            </div>

        </div>

    </div>

    `;

    let editingId = null;

    const modal = document.getElementById("projectModal");

    const title = document.getElementById("title");

    const description = document.getElementById("description");

    const image = document.getElementById("image");

    const githubUrl = document.getElementById("githubUrl");

    const liveUrl = document.getElementById("liveUrl");

    const technologies = document.getElementById("technologies");

    const featured = document.getElementById("featured");
        function openModal(project = null) {

        modal.classList.remove("hidden");

        if (project) {

            editingId = project.id;

            document.getElementById("modalTitle").textContent = "Edit Project";

            title.value = project.title || "";
            description.value = project.description || "";
            image.value = project.image || "";
            githubUrl.value = project.githubUrl || "";
            liveUrl.value = project.liveUrl || "";
            technologies.value = project.technologies || "";
            featured.checked = project.featured || false;

        } else {

            editingId = null;

            document.getElementById("modalTitle").textContent = "Add Project";

            title.value = "";
            description.value = "";
            image.value = "";
            githubUrl.value = "";
            liveUrl.value = "";
            technologies.value = "";
            featured.checked = false;

        }

    }


    function closeModal() {

        modal.classList.add("hidden");

    }


    document
        .getElementById("newProject")
        .onclick = () => openModal();


    document
        .getElementById("cancelProject")
        .onclick = closeModal();


    document
        .getElementById("saveProject")
        .onclick = async () => {

            const project = {

                title: title.value,
                description: description.value,
                image: image.value,
                githubUrl: githubUrl.value,
                liveUrl: liveUrl.value,
                technologies: technologies.value,
                featured: featured.checked

            };


            const saveButton = document.getElementById("saveProject");
            const status = document.getElementById("projectStatus");
            saveButton.disabled = true;
            status.textContent = "Saving...";
            try {
                if (editingId) {
                    await updateProject(editingId, project);
                } else {
                    await addProject(project);
                }
                closeModal();
                await ProjectsPage();
            } catch (error) {
                console.error("Unable to save project:", error);
                status.textContent = "Unable to save the project. Please check your input and try again.";
            } finally {
                saveButton.disabled = false;
            }

        };


    document
        .querySelectorAll(".edit-btn")
        .forEach(button => {

            button.onclick = () => {

                const project = projects.find(
                    p => p.id === button.dataset.id
                );

                openModal(project);

            };

        });


    document
        .querySelectorAll(".delete-btn")
        .forEach(button => {

            button.onclick = async () => {

                if (!confirm("Delete this project?")) {

                    return;

                }

                try {
                    await deleteProject(button.dataset.id);
                    await ProjectsPage();
                } catch (error) {
                    console.error("Unable to delete project:", error);
                    window.alert("Unable to delete this project. Please try again.");
                }

            };

        });


    document
        .getElementById("back")
        .onclick = () => {

            window.location.hash = "#admin/dashboard";

        };

}