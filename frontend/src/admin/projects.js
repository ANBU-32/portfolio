import {
    getProjects,
    deleteProject
} from "../api/api.js";
import { getApiErrorMessage } from "../api/api.js";
import { createProjectCard } from "./projectCard.js";
import { bindProjectFormSubmission } from "./submissionHandlers.js";

import "./admin.css";

export async function ProjectsPage() {

    const app = document.querySelector("#app");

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


        <p id="projectStatus" class="management-status" role="status"
           aria-live="polite"></p>
        <div id="projectsGrid" class="admin-grid">
            <p class="management-loading">Loading projects...</p>
        </div>



        <div id="projectModal"
             class="modal hidden"
             role="dialog"
             aria-modal="true"
             aria-labelledby="modalTitle">

            <form id="projectForm" class="modal-content">

                <h2 id="modalTitle">
                    Add Project
                </h2>

                <label for="title">Project title</label>
                <input id="title" name="title" required maxlength="200">

                <label for="description">Description</label>
                <textarea id="description" name="description" required
                          maxlength="5000"></textarea>

                <label for="category">Category</label>
                <input id="category" name="category" maxlength="100">

                <label for="image">Image URL</label>
                <input id="image" name="image" maxlength="2048">

                <label for="githubUrl">GitHub URL</label>
                <input id="githubUrl" name="githubUrl" maxlength="2048">

                <label for="liveUrl">Live URL</label>
                <input id="liveUrl" name="liveUrl" maxlength="2048">

                <label for="technologies">Technologies</label>
                <input id="technologies" name="technologies" maxlength="500">

                <label>

                    <input
                        id="featured"
                        type="checkbox"
                    >

                    Featured Project

                </label>

                <div class="actions">

                    <button id="saveProject" type="submit"
                            class="primary-btn">
                        Save
                    </button>

                    <button id="cancelProject" type="button"
                            class="secondary-btn">
                        Cancel
                    </button>
                </div>

                </form>

        </div>

    </div>

    `;

    const projectsGrid = document.getElementById("projectsGrid");
    const projectStatus = document.getElementById("projectStatus");
    let projects = [];

    const renderProjects = () => {
        projectsGrid.replaceChildren();

        if (projects.length === 0) {
            const empty = document.createElement("p");
            empty.className = "management-empty";
            empty.textContent = "No projects added yet.";
            projectsGrid.appendChild(empty);
            return;
        }

        projects.forEach(project => {
            projectsGrid.appendChild(
                createProjectCard(project, document)
            );
        });
    };

    try {
        projects = await getProjects();
        renderProjects();
    } catch (error) {
        projectsGrid.textContent =
            getApiErrorMessage(error, "Unable to load projects.");
    }

    let editingId = null;

    const modal = document.getElementById("projectModal");

    const title = document.getElementById("title");

    const description = document.getElementById("description");
    const category = document.getElementById("category");

    const image = document.getElementById("image");

    const githubUrl = document.getElementById("githubUrl");

    const liveUrl = document.getElementById("liveUrl");

    const technologies = document.getElementById("technologies");

    const featured = document.getElementById("featured");
    const form = document.getElementById("projectForm");
    const saveButton = document.getElementById("saveProject");
    bindProjectFormSubmission({
        form,
        fields: { title, description, category, image, githubUrl, liveUrl, technologies, featured },
        saveButton,
        status: projectStatus,
        getEditingId: () => editingId,
        onSuccess: async () => {
            closeModal();
            await ProjectsPage();
        }
    });
        function openModal(project = null) {

        modal.classList.remove("hidden");

        if (project) {

            editingId = project.id;

            document.getElementById("modalTitle").textContent = "Edit Project";

            title.value = project.title || "";
            description.value = project.description || "";
            category.value = project.category || "";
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
            category.value = "";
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
                    projectStatus.textContent = getApiErrorMessage(
                        error,
                        "Unable to delete the project."
                    );
                }

            };

        });


    document
        .getElementById("back")
        .onclick = () => {

            window.location.hash = "#admin-dashboard";

        };

    modal.addEventListener("keydown", event => {
        if (event.key === "Escape" && !modal.classList.contains("hidden")) {
            closeModal();
        }
    });

}
