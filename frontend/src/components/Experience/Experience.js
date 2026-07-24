import { experiences } from "../../data/experience.js";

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

    </section>

    `;
}