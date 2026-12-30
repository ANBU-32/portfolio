import {
    getSkills,
    deleteSkill
} from "../api/api.js";
import { getApiErrorMessage } from "../api/api.js";
import { safeImageUrl } from "../utils/url.js";
import { bindSkillFormSubmission } from "./submissionHandlers.js";
import "./admin.css";

export async function SkillsPage() {
    const app = document.querySelector("#app");

    app.innerHTML = `
        <div class="dashboard management-page">
            <header class="admin-header">
                <div>
                    <span class="page-eyebrow">Technology stack</span>
                    <h1>Skills Management</h1>
                    <p class="page-description">
                        Organize the technologies displayed on your portfolio.
                    </p>
                </div>
                <div class="header-actions">
                    <button id="addSkill" class="primary-btn">
                        <i class="fa-solid fa-plus" aria-hidden="true"></i>
                        Add Skill
                    </button>
                    <button id="back" class="secondary-btn">
                        <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
                        Dashboard
                    </button>
                </div>
            </header>

            <div class="management-summary">
                <span id="skillCount">0 skills</span>
            </div>
            <p id="skillStatus" class="management-status" role="status"
               aria-live="polite"></p>
            <div class="management-grid" id="skillGrid">
                <p class="management-loading">Loading skills...</p>
            </div>

            <div id="skillModal"
                 class="modal hidden"
                 role="dialog"
                 aria-modal="true"
                 aria-labelledby="skillModalTitle">
                <form id="skillForm" class="modal-content">
                    <h2 id="skillModalTitle">Add Skill</h2>
                    <label for="skillName">Skill name</label>
                    <input id="skillName" name="name" required maxlength="100">
                    <label for="skillCategory">Category</label>
                    <input id="skillCategory" name="category" required
                           maxlength="100">
                    <label for="skillLevel">Level</label>
                    <input id="skillLevel" name="level" required maxlength="100">
                    <label for="skillProficiency">Proficiency (0-100)</label>
                    <input id="skillProficiency"
                           name="proficiency"
                           type="number"
                           min="0"
                           max="100"
                           placeholder="Proficiency (0-100)"
                           required>
                    <label for="skillIcon">Icon URL</label>
                    <input id="skillIcon" name="icon" placeholder="Icon URL"
                           maxlength="2048">
                    <div class="actions">
                        <button id="saveSkill" type="submit"
                                class="primary-btn">Save</button>
                        <button id="cancelSkill" type="button" class="secondary-btn">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    const grid = app.querySelector("#skillGrid");
    const count = app.querySelector("#skillCount");
    const status = app.querySelector("#skillStatus");
    let skills = [];

    const renderSkills = () => {
        grid.replaceChildren();
        count.textContent =
            `${skills.length} ${skills.length === 1 ? "skill" : "skills"}`;

        if (skills.length === 0) {
            grid.appendChild(createEmptyState(
                "fa-solid fa-code",
                "No skills added yet",
                "Add your first technology to build your skills section."
            ));
            return;
        }

        skills.forEach(skill => {
        const card = document.createElement("article");
        card.className = "skill-management-card";

        const top = document.createElement("div");
        top.className = "skill-card-top";

        const iconWrap = document.createElement("div");
        iconWrap.className = "skill-card-icon";

        const safeIcon = safeImageUrl(skill.icon);
        if (safeIcon) {
            const icon = document.createElement("img");
            icon.src = safeIcon;
            icon.alt = "";
            icon.loading = "lazy";
            icon.decoding = "async";
            iconWrap.appendChild(icon);
        } else {
            iconWrap.innerHTML =
                '<i class="fa-solid fa-code" aria-hidden="true"></i>';
        }

        const heading = document.createElement("div");
        const name = document.createElement("h2");
        name.textContent = skill.name || "Untitled skill";
        const category = document.createElement("span");
        category.className = "category-badge";
        category.textContent = skill.category || "General";
        heading.append(name, category);
        top.append(iconWrap, heading);

        const meta = document.createElement("div");
        meta.className = "skill-card-meta";
        const levelLabel = document.createElement("span");
        levelLabel.textContent = "Level";
        const level = document.createElement("strong");
        level.textContent = skill.level || "Not set";
        meta.append(levelLabel, level);

        const progress = document.createElement("div");
        progress.className = "skill-progress";
        const progressTrack = document.createElement("div");
        progressTrack.className = "skill-progress-track";
        const progressBar = document.createElement("div");
        progressBar.className = "skill-progress-bar";
        const proficiency = Number(skill.proficiency) || 0;
        progressBar.style.width = `${Math.min(100, Math.max(0, proficiency))}%`;
        progressTrack.appendChild(progressBar);
        progress.append(progressTrack);

        const actions = document.createElement("div");
        actions.className = "card-actions";
        const edit = document.createElement("button");
        edit.className = "edit-btn";
        edit.type = "button";
        edit.dataset.id = skill.id || "";
        edit.textContent = "Edit";
        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.type = "button";
        remove.dataset.id = skill.id || "";
        remove.textContent = "Delete";
        actions.append(edit, remove);

        card.append(top, meta, progress, actions);
        grid.appendChild(card);
        });
    };

    try {
        skills = await getSkills();
        renderSkills();
    } catch (error) {
        grid.textContent =
            getApiErrorMessage(error, "Unable to load skills.");
    }

    app.querySelector("#back").onclick = () => {
        window.location.hash = "#admin-dashboard";
    };

    const modal = app.querySelector("#skillModal");
    const form = app.querySelector("#skillForm");
    const title = app.querySelector("#skillModalTitle");
    const nameInput = app.querySelector("#skillName");
    const categoryInput = app.querySelector("#skillCategory");
    const levelInput = app.querySelector("#skillLevel");
    const proficiencyInput = app.querySelector("#skillProficiency");
    const iconInput = app.querySelector("#skillIcon");
    const saveButton = app.querySelector("#saveSkill");
    let editingId = null;

    const openModal = (skill = null) => {
        editingId = skill?.id || null;
        title.textContent = skill ? "Edit Skill" : "Add Skill";
        nameInput.value = skill?.name || "";
        categoryInput.value = skill?.category || "";
        levelInput.value = skill?.level || "";
        proficiencyInput.value = skill?.proficiency ?? "";
        iconInput.value = skill?.icon || "";
        modal.classList.remove("hidden");
        nameInput.focus();
    };

    app.querySelector("#addSkill").onclick = () => openModal();
    app.querySelector("#cancelSkill").onclick = () => {
        modal.classList.add("hidden");
    };

    bindSkillFormSubmission({
        form,
        fields: {
            name: nameInput,
            category: categoryInput,
            level: levelInput,
            proficiency: proficiencyInput,
            icon: iconInput
        },
        saveButton,
        status,
        getEditingId: () => editingId,
        onSuccess: () => SkillsPage()
    });

    app.querySelectorAll(".edit-btn").forEach(button => {
        button.onclick = () => {
            const skill = skills.find(item => item.id === button.dataset.id);
            openModal(skill);
        };
    });

    app.querySelectorAll(".delete-btn").forEach(button => {
        button.onclick = async () => {
            if (!confirm("Delete this skill?")) {
                return;
            }

            try {
                await deleteSkill(button.dataset.id);
                await SkillsPage();
            } catch (error) {
                status.textContent = getApiErrorMessage(
                    error,
                    "Unable to delete the skill."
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
