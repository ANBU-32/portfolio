import {
    getExperience,
    deleteExperience
} from "../api/api.js";
import { getApiErrorMessage } from "../api/api.js";
import { bindExperienceFormSubmission } from "./submissionHandlers.js";
import "./admin.css";

export async function ExperiencePage() {
    const app = document.querySelector("#app");

    app.innerHTML = `
        <div class="dashboard management-page">
            <header class="admin-header">
                <div>
                    <span class="page-eyebrow">Professional journey</span>
                    <h1>Experience Management</h1>
                    <p class="page-description">
                        Manage the roles and projects shown in your timeline.
                    </p>
                </div>
                <div class="header-actions">
                    <button id="addExperience" class="primary-btn">
                        <i class="fa-solid fa-plus" aria-hidden="true"></i>
                        Add Experience
                    </button>
                    <button id="back" class="secondary-btn">
                        <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
                        Dashboard
                    </button>
                </div>
            </header>

            <div class="management-summary">
                <span id="experienceCount">0 entries</span>
            </div>
            <p id="experienceStatus" class="management-status" role="status"
               aria-live="polite"></p>
            <div class="experience-timeline" id="experienceGrid">
                <p class="management-loading">Loading experience...</p>
            </div>

            <div id="experienceModal"
                 class="modal hidden"
                 role="dialog"
                 aria-modal="true"
                 aria-labelledby="experienceModalTitle">
                <form id="experienceForm" class="modal-content">
                    <h2 id="experienceModalTitle">Add Experience</h2>
                    <label for="experienceRole">Role</label>
                    <input id="experienceRole" name="role" required
                           maxlength="200">
                    <label for="experienceCompany">Company</label>
                    <input id="experienceCompany"
                           name="company"
                           placeholder="Company"
                           maxlength="200"
                           required>
                    <label for="experienceDuration">Duration</label>
                    <input id="experienceDuration"
                           name="duration"
                           placeholder="Duration"
                           maxlength="100"
                           required>
                    <label for="experienceLocation">Location</label>
                    <input id="experienceLocation"
                           name="location"
                           placeholder="Location"
                           maxlength="200"
                           required>
                    <label for="experienceDescription">Description</label>
                    <textarea id="experienceDescription"
                              name="description"
                              rows="5"
                              placeholder="Description"
                              maxlength="5000"
                              required></textarea>
                    <label for="experienceTechnologies">Technologies</label>
                    <input id="experienceTechnologies"
                           name="technologies"
                           placeholder="Technologies (comma separated)"
                           maxlength="500"
                           required>
                    <div class="actions">
                        <button id="saveExperience" type="submit"
                                class="primary-btn">Save</button>
                        <button id="cancelExperience"
                                type="button"
                                class="secondary-btn">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    const grid = app.querySelector("#experienceGrid");
    const count = app.querySelector("#experienceCount");
    const status = app.querySelector("#experienceStatus");
    let experiences = [];

    const renderExperiences = () => {
        grid.replaceChildren();
        count.textContent =
            `${experiences.length} ${experiences.length === 1 ? "entry" : "entries"}`;

        if (experiences.length === 0) {
            grid.appendChild(createEmptyState(
                "fa-solid fa-briefcase",
                "No experience added yet",
                "Add your first role to build your professional timeline."
            ));
            return;
        }

        experiences.forEach(experience => {
        const card = document.createElement("article");
        card.className = "experience-management-card";

        const marker = document.createElement("div");
        marker.className = "timeline-marker";
        marker.innerHTML =
            '<i class="fa-solid fa-briefcase" aria-hidden="true"></i>';

        const content = document.createElement("div");
        content.className = "experience-card-content";

        const header = document.createElement("div");
        header.className = "experience-card-header";
        const role = document.createElement("h2");
        role.textContent = experience.role || "Untitled role";
        const duration = document.createElement("span");
        duration.className = "duration-badge";
        duration.textContent = experience.duration || "Duration not set";
        header.append(role, duration);

        const company = document.createElement("h3");
        company.textContent = experience.company || "Company not set";

        const location = document.createElement("p");
        location.className = "experience-location";
        location.innerHTML =
            '<i class="fa-solid fa-location-dot" aria-hidden="true"></i>';
        location.append(document.createTextNode(
            ` ${experience.location || "Location not set"}`
        ));

        const description = document.createElement("p");
        description.className = "experience-description";
        description.textContent = experience.description || "";

        const technologies = document.createElement("div");
        technologies.className = "technology-tags";
        (experience.technologies || "")
            .split(",")
            .map(item => item.trim())
            .filter(Boolean)
            .forEach(technology => {
                const tag = document.createElement("span");
                tag.textContent = technology;
                technologies.appendChild(tag);
            });

        const actions = document.createElement("div");
        actions.className = "card-actions";
        const edit = document.createElement("button");
        edit.className = "edit-btn";
        edit.type = "button";
        edit.dataset.id = experience.id || "";
        edit.textContent = "Edit";
        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.type = "button";
        remove.dataset.id = experience.id || "";
        remove.textContent = "Delete";
        actions.append(edit, remove);

        content.append(
            header,
            company,
            location,
            description,
            technologies,
            actions
        );
        card.append(marker, content);
        grid.appendChild(card);
        });
    };

    try {
        experiences = await getExperience();
        renderExperiences();
    } catch (error) {
        grid.textContent =
            getApiErrorMessage(error, "Unable to load experience.");
    }

    app.querySelector("#back").onclick = () => {
        window.location.hash = "#admin-dashboard";
    };

    const modal = app.querySelector("#experienceModal");
    const form = app.querySelector("#experienceForm");
    const title = app.querySelector("#experienceModalTitle");
    const roleInput = app.querySelector("#experienceRole");
    const companyInput = app.querySelector("#experienceCompany");
    const durationInput = app.querySelector("#experienceDuration");
    const locationInput = app.querySelector("#experienceLocation");
    const descriptionInput = app.querySelector("#experienceDescription");
    const technologiesInput = app.querySelector("#experienceTechnologies");
    const saveButton = app.querySelector("#saveExperience");
    let editingId = null;

    const openModal = (experience = null) => {
        editingId = experience?.id || null;
        title.textContent = experience ? "Edit Experience" : "Add Experience";
        roleInput.value = experience?.role || "";
        companyInput.value = experience?.company || "";
        durationInput.value = experience?.duration || "";
        locationInput.value = experience?.location || "";
        descriptionInput.value = experience?.description || "";
        technologiesInput.value = experience?.technologies || "";
        modal.classList.remove("hidden");
        roleInput.focus();
    };

    app.querySelector("#addExperience").onclick = () => openModal();
    app.querySelector("#cancelExperience").onclick = () => {
        modal.classList.add("hidden");
    };

    bindExperienceFormSubmission({
        form,
        fields: {
            role: roleInput,
            company: companyInput,
            duration: durationInput,
            location: locationInput,
            description: descriptionInput,
            technologies: technologiesInput
        },
        saveButton,
        status,
        getEditingId: () => editingId,
        onSuccess: () => ExperiencePage()
    });

    app.querySelectorAll(".edit-btn").forEach(button => {
        button.onclick = () => {
            const experience = experiences.find(
                item => item.id === button.dataset.id
            );
            openModal(experience);
        };
    });

    app.querySelectorAll(".delete-btn").forEach(button => {
        button.onclick = async () => {
            if (!confirm("Delete this experience?")) {
                return;
            }

            try {
                await deleteExperience(button.dataset.id);
                await ExperiencePage();
            } catch (error) {
                status.textContent = getApiErrorMessage(
                    error,
                    "Unable to delete the experience."
                );
            }
        };
    });
}

function createEmptyState(icon, title, description) {
    const state = document.createElement("div");
    state.className = "management-empty";
    state.innerHTML = `
        <div class="management-empty-icon">
            <i class="${icon}" aria-hidden="true"></i>
        </div>
        <h2>${title}</h2>
        <p>${description}</p>
    `;
    return state;
}
