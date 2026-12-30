import mbbs from "../../assets/projects/optimized/mbbs.jpg";
import library from "../../assets/projects/optimized/library.jpg";
import dashboard from "../../assets/projects/optimized/dashboard.jpg";
import portfolio from "../../assets/projects/optimized/portfolio.jpg";
import { renderProjectLinks } from "./projectLinks.js";

const projects = [
  {
    title: "MBBS Abroad Admission Portal",
    category: "Featured Project",
    description:
      "A responsive admission portal for the International University of Kyrgyzstan, built to present MBBS admission information to Indian students.",
    tech: ["HTML", "CSS", "JavaScript"],
    github: "https://github.com/ANBU-32/mbbs-iuk",
    live: "https://online-webpage.vercel.app/",
    image: mbbs
  },

  {
    title: "Smart Library Management",
    category: "CRUD Application",
    description:
      "A browser-based library management app with create, read, update, and delete workflows, plus search and filtering backed by Local Storage.",
    tech: ["HTML", "CSS", "JavaScript"],
    github: "#",
    live: "#",
    image: library
  },

  {
    title: "Admin Dashboard",
    category: "Dashboard UI",
    description:
      "A responsive admin dashboard interface laid out with CSS Grid and Flexbox.",
    tech: ["HTML", "CSS", "Grid"],
    github: "#",
    live: "#",
    image: dashboard
  },

  {
    title: "Premium Portfolio",
    category: "Portfolio",
    description:
      "An animated developer portfolio built with JavaScript, GSAP, and Three.js.",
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
          alt="Screenshot of ${project.title}"
          loading="lazy"
          decoding="async"
          width="1200"
          height="800"
        />
      </div>

      <div class="project-content">

        <span class="project-category">
          ${project.category}
        </span>

        <h3>${project.title}</h3>

        <p>${project.description}</p>

        <div class="project-tech">
          ${techBadges(project.tech)}
        </div>

        ${renderProjectLinks(project)}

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
Selected work in responsive interfaces, browser-based tools, and web applications.
</p>

</div>

<div class="projects-grid">

${projects.map(projectCard).join("")}

</div>

</section>

`;

}
