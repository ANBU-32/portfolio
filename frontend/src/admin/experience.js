import {
    addExperience,
    deleteExperience,
    getExperience,
    updateExperience
} from "../api/api.js";
import { escapeHtml } from "../scripts/html.js";
import "./admin.css";

export async function ExperiencePage() {
    const app = document.querySelector("#app");
    let experiences;
    try {
        experiences = await getExperience();
        if (!Array.isArray(experiences)) throw new Error("Invalid experience response.");
    } catch (error) {
        console.error("Unable to load experience:", error);
        app.innerHTML = `<div class="dashboard"><p role="alert">Unable to load experience. Please try again.</p></div>`;
        return;
    }

    app.innerHTML = `
        <div class="dashboard">
            <header class="admin-header">
                <h1>Experience Management</h1>
                <div>
                    <button id="newExperience" class="primary-btn">+ Add Experience</button>
                    <button id="back" class="secondary-btn">Dashboard</button>
                </div>
            </header>
            <div class="admin-grid">
                ${experiences.map(item => `
                    <article class="admin-card">
                        <h2>${escapeHtml(item.role)}</h2>
                        <p>${escapeHtml(item.company)}</p>
                        <p>${escapeHtml(item.duration)}</p>
                        <p>${escapeHtml(item.description)}</p>
                        <p>Technologies: ${escapeHtml(item.technologies)}</p>
                        <div class="actions">
                            <button class="edit-btn" data-id="${escapeHtml(item.id)}">Edit</button>
                            <button class="delete-btn" data-id="${escapeHtml(item.id)}">Delete</button>
                        </div>
                    </article>
                `).join("")}
            </div>
            <div id="experienceModal" class="modal hidden">
                <form id="experienceForm" class="modal-content">
                    <h2 id="experienceModalTitle">Add Experience</h2>
                    <label for="experienceCompany">Company</label>
                    <input id="experienceCompany" maxlength="150" required>
                    <label for="experienceRole">Role</label>
                    <input id="experienceRole" maxlength="150" required>
                    <label for="experienceDuration">Duration</label>
                    <input id="experienceDuration" maxlength="100">
                    <label for="experienceDescription">Description</label>
                    <textarea id="experienceDescription" maxlength="2000"></textarea>
                    <label for="experienceTechnologies">Technologies (comma separated)</label>
                    <input id="experienceTechnologies" maxlength="500">
                    <p id="experienceStatus" role="status" aria-live="polite"></p>
                    <div class="actions">
                        <button class="primary-btn" type="submit">Save</button>
                        <button id="cancelExperience" class="secondary-btn" type="button">Cancel</button>
                    </div>
                </form>
            </div>
        </div>`;

    const modal = document.getElementById("experienceModal");
    const form = document.getElementById("experienceForm");
    const status = document.getElementById("experienceStatus");
    let editingId = null;
    const fields = {
        company: document.getElementById("experienceCompany"),
        role: document.getElementById("experienceRole"),
        duration: document.getElementById("experienceDuration"),
        description: document.getElementById("experienceDescription"),
        technologies: document.getElementById("experienceTechnologies")
    };

    const openModal = item => {
        editingId = item?.id || null;
        document.getElementById("experienceModalTitle").textContent =
            item ? "Edit Experience" : "Add Experience";
        Object.entries(fields).forEach(([key, field]) => {
            field.value = item?.[key] || "";
        });
        status.textContent = "";
        modal.classList.remove("hidden");
        fields.company.focus();
    };

    document.getElementById("newExperience").onclick = () => openModal();
    document.getElementById("cancelExperience").onclick = () => modal.classList.add("hidden");
    document.getElementById("back").onclick = () => { window.location.hash = "#admin/dashboard"; };

    form.onsubmit = async event => {
        event.preventDefault();
        const saveButton = form.querySelector('button[type="submit"]');
        const experience = Object.fromEntries(
            Object.entries(fields).map(([key, field]) => [key, field.value.trim()])
        );
        saveButton.disabled = true;
        status.textContent = "Saving...";
        try {
            if (editingId) await updateExperience(editingId, experience);
            else await addExperience(experience);
            await ExperiencePage();
        } catch (error) {
            console.error("Unable to save experience:", error);
            status.textContent = "Unable to save experience. Please check the values and try again.";
        } finally {
            saveButton.disabled = false;
        }
    };

    document.querySelectorAll(".edit-btn").forEach(button => {
        button.onclick = () => openModal(experiences.find(item => item.id === button.dataset.id));
    });
    document.querySelectorAll(".delete-btn").forEach(button => {
        button.onclick = async () => {
            if (!window.confirm("Delete this experience entry?")) return;
            try {
                await deleteExperience(button.dataset.id);
                await ExperiencePage();
            } catch (error) {
                console.error("Unable to delete experience:", error);
                window.alert("Unable to delete this experience entry. Please try again.");
            }
        };
    });
}
