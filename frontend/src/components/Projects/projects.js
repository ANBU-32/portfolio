import mbbs from "../../assets/projects/mbbs.png";
import library from "../../assets/projects/library.png";
import dashboard from "../../assets/projects/dashboard.png";
import portfolio from "../../assets/projects/portfolio.png";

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
    github: "#",
    live: "#",
    image: library
  },

  {
    title: "Admin Dashboard",
    category: "Dashboard UI",
    description:
      "Responsive Admin Dashboard built using CSS Grid and Flexbox.",
    tech: ["HTML", "CSS", "Grid"],
    github: "#",
    live: "#",
    image: dashboard
  },

  {
    title: "Premium Portfolio",
    category: "Portfolio",
    description:
      "Modern animated developer portfolio.",
    tech: ["JavaScript", "GSAP", "Three.js"],
    github: "#",
    live: "#",
    image: portfolio
  }
];

function techBadges(stack) {
  return stack.map(item => `<span>${item}</span>`).join("");
}

function projectCard(project) {
  return `
    <article class="project-card">

      <div class="project-image">
        <img
          src="${project.image}"
          alt="${project.title}"
          loading="lazy"
        />
      </div>

      <div class="project-content">

        <span class="project-category">
          ${project.category}
        </span>

        <h2>${project.title}</h2>

        <p>${project.description}</p>

        <div class="project-tech">
          ${techBadges(project.tech)}
        </div>

        <div class="project-links">

          <a
            href="${project.github}"
            target="_blank"
            class="github-btn"
          >
            GitHub
          </a>

          <a
            href="${project.live}"
            target="_blank"
            class="live-btn"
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

</div>

<div class="projects-grid">

${projects.map(projectCard).join("")}

</div>

</section>

`;

}