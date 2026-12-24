import {
    getSkills,
    addSkill,
    updateSkill,
    deleteSkill
} from "../api/api.js";
import "./admin.css";

export async function SkillsPage() {
    const app = document.querySelector("#app");
    const skills = await getSkills();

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
            <div class="management-grid" id="skillGrid"></div>

            <div id="skillModal" class="modal hidden">
                <form id="skillForm" class="modal-content">
                    <h2 id="skillModalTitle">Add Skill</h2>
                    <input id="skillName" name="name" placeholder="Skill name" required>
                    <input id="skillCategory" name="category" placeholder="Category" required>
                    <input id="skillLevel" name="level" placeholder="Level" required>
                    <input id="skillProficiency"
                           name="proficiency"
                           type="number"
                           min="0"
                           max="100"
                           placeholder="Proficiency (0-100)"
                           required>
                    <input id="skillIcon" name="icon" placeholder="Icon URL">
                    <div class="actions">
                        <button type="submit" class="primary-btn">Save</button>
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
    count.textContent =
        `${skills.length} ${skills.length === 1 ? "skill" : "skills"}`;

    if (skills.length === 0) {
        grid.appendChild(createEmptyState(
            "fa-solid fa-code",
            "No skills added yet",
            "Add your first technology to build your skills section."
        ));
    }

    skills.forEach(skill => {
        const card = document.createElement("article");
        card.className = "skill-management-card";

        const top = document.createElement("div");
        top.className = "skill-card-top";

        const iconWrap = document.createElement("div");
        iconWrap.className = "skill-card-icon";

        if (skill.icon) {
            const icon = document.createElement("img");
            icon.src = skill.icon;
            icon.alt = "";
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
        actions.innerHTML = `
            <button class="edit-btn" type="button" data-id="${skill.id}">Edit</button>
            <button class="delete-btn" type="button" data-id="${skill.id}">Delete</button>
        `;

        card.append(top, meta, progress, actions);
        grid.appendChild(card);
    });

    app.querySelector("#back").onclick = () => {
        window.location.hash = "#dashboard";
    };

    const modal = app.querySelector("#skillModal");
    const form = app.querySelector("#skillForm");
    const title = app.querySelector("#skillModalTitle");
    const nameInput = app.querySelector("#skillName");
    const categoryInput = app.querySelector("#skillCategory");
    const levelInput = app.querySelector("#skillLevel");
    const proficiencyInput = app.querySelector("#skillProficiency");
    const iconInput = app.querySelector("#skillIcon");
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

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const skill = {
            name: nameInput.value.trim(),
            category: categoryInput.value.trim(),
            level: levelInput.value.trim(),
            proficiency: Number(proficiencyInput.value),
            icon: iconInput.value.trim()
        };

        try {
            if (editingId) {
                await updateSkill(editingId, skill);
            } else {
                await addSkill(skill);
            }
            await SkillsPage();
        } catch (error) {
            console.error("Unable to save skill:", error);
            alert("Unable to save the skill. Please try again.");
        }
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
                console.error("Unable to delete skill:", error);
                alert("Unable to delete the skill. Please try again.");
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
