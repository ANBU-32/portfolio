import { experiences } from "../../data/experience.js";

export function Experience() {

    return `

    <section class="experience-section" id="experience">

        <div class="section-header">

            <span>EXPERIENCE</span>

            <h2>
                My Professional Journey
            </h2>

            <p>
                I build web interfaces and backend APIs with JavaScript, Java,
                and Spring Boot.
            </p>

        </div>


        <div class="experience-container">

            ${experiences.map(exp => `

                <div class="experience-card">

                    <div class="experience-top">

                        <h3>${exp.role}</h3>

                        <span>
                            ${exp.duration}
                        </span>

                    </div>


                    ${exp.company ? `<h4>${exp.company}</h4>` : ""}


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
