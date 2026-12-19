import mbbs from "../../assets/projects/mbbs.png";
import library from "../../assets/projects/library.png";
import dashboard from "../../assets/projects/dashboard.png";
import portfolio from "../../assets/projects/portfolio.png";
import { getProjects } from "../../api/api.js";
import { escapeHtml, safeExternalUrl, safeImageUrl } from "../../scripts/html.js";

const projects = [
  {
    title: "MBBS Abroad Admission Portal",
    category: "Featured Project",
    description:
      "Responsive admission portal for International University of Kyrgyzstan helping Indian students with MBBS admissions.",
    tech: ["HTML", "CSS", "JavaScript"],
    github: "https://github.com/ANBU-32/mbbs-iuk",
    live: "https://online-webpage.vercel.app/",
    image: mbbs
  },

  {
    title: "Smart Library Management",
    category: "CRUD Application",
    description:
      "Library management system with CRUD operations, Local Storage, Search and Filter.",
    tech: ["HTML", "CSS", "JavaScript"],
    github: "https://github.com/ANBU-32/BOOK-LIBRARY",
    live: "",
    image: library
  },

  {
    title: "Admin Dashboard",
    category: "Dashboard UI",
    description:
      "Responsive Admin Dashboard built using CSS Grid and Flexbox.",
    tech: ["HTML", "CSS", "Grid"],
    github: "https://github.com/ANBU-32/Admin-Dashboard",
    live: "",
    image: dashboard
  },

  {
    title: "Premium Portfolio",
    category: "Portfolio",
    description:
      "Modern animated developer portfolio.",
    tech: ["JavaScript", "GSAP", "Three.js"],
    github: "https://github.com/ANBU-32/portfolio",
    live: "",
    image: portfolio
  }
];

function techBadges(stack) {
  return stack.map(item => `<span>${escapeHtml(item)}</span>`).join("");
}

function projectCard(project) {
  const github = safeExternalUrl(project.github);
  const live = safeExternalUrl(project.live);
  return `
    <article class="project-card">

      <div class="project-image">
        <img
          src="${escapeHtml(project.image)}"
          alt="${escapeHtml(project.title)}"
          loading="lazy"
        />
      </div>

      <div class="project-content">

        <span class="project-category">
          ${escapeHtml(project.category)}
        </span>

        <h2>${escapeHtml(project.title)}</h2>

        <p>${escapeHtml(project.description)}</p>

        <div class="project-tech">
          ${techBadges(project.tech)}
        </div>

        <div class="project-links">

          <a
            href="${escapeHtml(github)}"
            target="_blank"
            rel="noopener noreferrer"
            class="github-btn"
            ${github ? "" : "hidden"}
          >
            GitHub
          </a>

          <a
            href="${escapeHtml(live)}"
            target="_blank"
            rel="noopener noreferrer"
            class="live-btn"
            ${live ? "" : "hidden"}
          >
            Live Demo
          </a>

        </div>

      </div>

    </article>
  `;
}
export function Projects() {

  return `

<section class="projects section" id="projects">

<div class="section-header">

<span class="section-tag">
Portfolio
</span>

<h2>
Selected Projects
</h2>

<p>
A collection of projects showcasing responsive design,
modern frontend development and real-world applications.
</p>

<p id="projectNotice" role="status" aria-live="polite"></p>

</div>

<div class="projects-grid">

${projects.map(projectCard).join("")}

</div>

</section>

`;

}

export async function initProjects() {
  const grid = document.querySelector(".projects-grid");
  if (!grid) return;

  const notice = document.getElementById("projectNotice");
  try {
  const items = await getProjects();
  if (!Array.isArray(items)) {
    throw new Error("The projects API returned an invalid response.");
  }
  if (items.length === 0) return;

    grid.innerHTML = items.map(project => {
      const technologies = String(project.technologies || "")
        .split(",")
        .map(item => item.trim())
        .filter(Boolean);
      const image = safeImageUrl(project.image);
      return projectCard({
        title: project.title,
        category: project.featured ? "Featured Project" : "Project",
        description: project.description,
        tech: technologies,
        github: project.githubUrl,
        live: project.liveUrl,
        image: image || portfolio
      });
    }).join("");
  } catch (error) {
    console.error("Unable to load portfolio projects:", error);
    if (notice) notice.textContent = "Showing featured projects; live project data is unavailable.";
  }
}