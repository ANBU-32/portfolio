import { experiences } from "../../data/experience.js";
import { getExperience } from "../../api/api.js";
import { escapeHtml } from "../../scripts/html.js";

export function Experience() {

    return `

    <section class="experience-section" id="experience">

        <div class="section-header">

            <span>EXPERIENCE</span>

            <h1>
                My Professional Journey
            </h1>

            <p>
                My experience in developing modern
                full stack applications and solving
                real-world problems.
            </p>

        </div>


        <div class="experience-container">

            ${experiences.map(exp => `

                <div class="experience-card">

                    <div class="experience-top">

                        <h2>${exp.role}</h2>

                        <span>
                            ${exp.duration}
                        </span>

                    </div>


                    <h3>
                        ${exp.company}
                    </h3>


                    <p class="location">
                        <i class="fa-solid fa-location-dot"></i>
                        ${exp.location}
                    </p>


                    <p class="description">
                        ${exp.description}
                    </p>


                    <div class="technology-list">

                        ${exp.technologies.map(tech => `
                            <span>${tech}</span>
                        `).join("")}

                    </div>

                </div>

            `).join("")}

        </div>

        <p id="experienceNotice" role="status" aria-live="polite"></p>

    </section>

    `;
}

export async function initExperience() {
    const container = document.querySelector(".experience-container");
    if (!container) return;

    const notice = document.getElementById("experienceNotice");
    try {
        const items = await getExperience();
        if (!Array.isArray(items)) {
            throw new Error("The experience API returned an invalid response.");
        }
        if (items.length === 0) return;

        container.innerHTML = items.map(item => `
            <article class="experience-card">
                <div class="experience-top">
                    <h2>${escapeHtml(item.role)}</h2>
                    <span>${escapeHtml(item.duration)}</span>
                </div>
                <h3>${escapeHtml(item.company)}</h3>
                <p class="description">${escapeHtml(item.description)}</p>
                <div class="technology-list">
                    ${String(item.technologies || "").split(",").map(technology => technology.trim())
                        .filter(Boolean).map(technology => `<span>${escapeHtml(technology)}</span>`).join("")}
                </div>
            </article>
        `).join("");
    } catch (error) {
        console.error("Unable to load portfolio experience:", error);
        if (notice) notice.textContent = "Showing featured experience; live experience data is unavailable.";
    }
}