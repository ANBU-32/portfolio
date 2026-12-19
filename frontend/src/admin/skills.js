import {
    addSkill,
    deleteSkill,
    getSkills,
    updateSkill
} from "../api/api.js";
import { escapeHtml } from "../scripts/html.js";
import "./admin.css";

export async function SkillsPage() {
    const app = document.querySelector("#app");
    let skills;
    try {
        skills = await getSkills();
        if (!Array.isArray(skills)) throw new Error("Invalid skills response.");
    } catch (error) {
        console.error("Unable to load skills:", error);
        app.innerHTML = `<div class="dashboard"><p role="alert">Unable to load skills. Please try again.</p></div>`;
        return;
    }

    app.innerHTML = `
        <div class="dashboard">
            <header class="admin-header">
                <h1>Skills Management</h1>
                <div>
                    <button id="newSkill" class="primary-btn">+ Add Skill</button>
                    <button id="back" class="secondary-btn">Dashboard</button>
                </div>
            </header>
            <div class="admin-grid">
                ${skills.map(skill => `
                    <article class="admin-card">
                        <h2>${escapeHtml(skill.name)}</h2>
                        <p>Category: ${escapeHtml(skill.category)}</p>
                        <p>Level: ${escapeHtml(skill.level)}</p>
                        <p>Proficiency: ${escapeHtml(skill.proficiency)}%</p>
                        <div class="actions">
                            <button class="edit-btn" data-id="${escapeHtml(skill.id)}">Edit</button>
                            <button class="delete-btn" data-id="${escapeHtml(skill.id)}">Delete</button>
                        </div>
                    </article>
                `).join("")}
            </div>
            <div id="skillModal" class="modal hidden">
                <form id="skillForm" class="modal-content">
                    <h2 id="skillModalTitle">Add Skill</h2>
                    <label for="skillName">Name</label>
                    <input id="skillName" maxlength="100" required>
                    <label for="skillCategory">Category</label>
                    <input id="skillCategory" maxlength="100">
                    <label for="skillLevel">Level</label>
                    <input id="skillLevel" maxlength="100">
                    <label for="skillProficiency">Proficiency (0 to 100)</label>
                    <input id="skillProficiency" type="number" min="0" max="100" value="0">
                    <label for="skillIcon">Icon</label>
                    <input id="skillIcon" maxlength="100">
                    <p id="skillStatus" role="status" aria-live="polite"></p>
                    <div class="actions">
                        <button class="primary-btn" type="submit">Save</button>
                        <button id="cancelSkill" class="secondary-btn" type="button">Cancel</button>
                    </div>
                </form>
            </div>
        </div>`;

    const modal = document.getElementById("skillModal");
    const form = document.getElementById("skillForm");
    const status = document.getElementById("skillStatus");
    let editingId = null;
    const fields = {
        name: document.getElementById("skillName"),
        category: document.getElementById("skillCategory"),
        level: document.getElementById("skillLevel"),
        proficiency: document.getElementById("skillProficiency"),
        icon: document.getElementById("skillIcon")
    };

    const openModal = skill => {
        editingId = skill?.id || null;
        document.getElementById("skillModalTitle").textContent = skill ? "Edit Skill" : "Add Skill";
        Object.entries(fields).forEach(([key, field]) => {
            field.value = skill?.[key] ?? (key === "proficiency" ? "0" : "");
        });
        status.textContent = "";
        modal.classList.remove("hidden");
        fields.name.focus();
    };

    document.getElementById("newSkill").onclick = () => openModal();
    document.getElementById("cancelSkill").onclick = () => modal.classList.add("hidden");
    document.getElementById("back").onclick = () => { window.location.hash = "#admin/dashboard"; };

    form.onsubmit = async event => {
        event.preventDefault();
        const saveButton = form.querySelector('button[type="submit"]');
        const skill = Object.fromEntries(
            Object.entries(fields).map(([key, field]) => [key, field.value.trim()])
        );
        skill.proficiency = Number(skill.proficiency);
        saveButton.disabled = true;
        status.textContent = "Saving...";
        try {
            if (editingId) await updateSkill(editingId, skill);
            else await addSkill(skill);
            await SkillsPage();
        } catch (error) {
            console.error("Unable to save skill:", error);
            status.textContent = "Unable to save the skill. Please check the values and try again.";
        } finally {
            saveButton.disabled = false;
        }
    };

    document.querySelectorAll(".edit-btn").forEach(button => {
        button.onclick = () => openModal(skills.find(skill => skill.id === button.dataset.id));
    });
    document.querySelectorAll(".delete-btn").forEach(button => {
        button.onclick = async () => {
            if (!window.confirm("Delete this skill?")) return;
            try {
                await deleteSkill(button.dataset.id);
                await SkillsPage();
            } catch (error) {
                console.error("Unable to delete skill:", error);
                window.alert("Unable to delete this skill. Please try again.");
            }
        };
    });
}
