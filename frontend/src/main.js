import "./styles/global.css";
import "./styles/navbar.css";
import "./styles/hero.css";
import "./styles/about.css";
import "./styles/projects.css";
import "./styles/contact.css";
import "./styles/footer.css";
import "./styles/experience.css";
import "./styles/services.css";
import "./styles/skills.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

import { Navbar } from "./components/Navbar/navbar";
import { Hero } from "./components/Hero/hero";
import { About } from "./components/About/about";
import { Skills, initSkills } from "./components/Skills/skills";
import { Projects, initProjects } from "./components/Projects/projects";
import { Experience, initExperience } from "./components/Experience/Experience.js";
import { Services } from "./components/Services/services.js";
import { Contact } from "./data/contact";
import { Footer, initFooter } from "./data/footer";
import { initTiltCards } from "./scripts/utils";
import { submitContact } from "./api/api.js";

const app = document.querySelector("#app");
const adminRoutes = {
    "#admin/dashboard": () => import("./admin/Dashboard.js").then(module => module.AdminDashboard),
    "#admin/projects": () => import("./admin/projects.js").then(module => module.ProjectsPage),
    "#admin/skills": () => import("./admin/skills.js").then(module => module.SkillsPage),
    "#admin/experience": () => import("./admin/experience.js").then(module => module.ExperiencePage),
    "#admin/messages": () => import("./admin/messages.js").then(module => module.MessagesPage)
};

function initContactForm() {
    document.getElementById("contactForm")?.addEventListener("submit", async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector('button[type="submit"]');
        const status = form.querySelector("[role=status]");
        const formData = new FormData(form);
        button.disabled = true;
        status.textContent = "Sending message...";
        try {
            await submitContact({
                name: formData.get("name").trim(),
                email: formData.get("email").trim(),
                subject: formData.get("subject").trim(),
                message: formData.get("message").trim()
            });
            form.reset();
            status.textContent = "Thanks - your message was sent.";
        } catch (error) {
            console.error("Contact form submission failed:", error);
            status.textContent = error.status === 400
                ? "Please check your details and try again."
                : "Unable to send your message right now. Please try again later.";
        } finally {
            button.disabled = false;
        }
    });
}

function renderPortfolio() {
    app.innerHTML = `
        ${Navbar()}
        ${Hero()}
        ${About()}
        ${Skills()}
        ${Services()}
        ${Projects()}
        ${Experience()}
        ${Contact()}
        ${Footer()}
    `;

    loadVisualEnhancements();
    initTiltCards();
    initFooter();
    initProjects();
    initSkills();
    initExperience();
    initContactForm();
}

function loadVisualEnhancements() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    Promise.all([
        import("./scripts/particles.js"),
        import("./scripts/animation.js"),
        import("./scripts/lenis.js")
    ]).then(([particles, animations, smoothScroll]) => {
        if (!document.getElementById("home")) return;
        particles.initParticles();
        animations.initAnimations();
        smoothScroll.initLenis();
    }).catch(error => {
        console.error("Unable to load portfolio visual enhancements:", error);
    });
}

async function handleAdminRoute() {
    const route = window.location.hash;
    if (route === "#admin/login") {
        const { AdminLogin } = await import("./admin/Login.js");
        if (window.location.hash === route) AdminLogin();
        return;
    }

    const loadAdminRoute = adminRoutes[route];
    if (!loadAdminRoute) return;
    if (!sessionStorage.getItem("token")) {
        window.location.hash = "#admin/login";
        return;
    }

    const renderAdminRoute = await loadAdminRoute();
    if (window.location.hash === route) renderAdminRoute();
}

function isAdminRoute(route) {
    return route === "#admin/login" || Object.hasOwn(adminRoutes, route);
}

window.addEventListener("hashchange", () => {
    if (isAdminRoute(window.location.hash)) {
        handleAdminRoute();
    } else if (!document.getElementById("home")) {
        renderPortfolio();
    }
});

if (isAdminRoute(window.location.hash)) {
    handleAdminRoute();
} else {
    renderPortfolio();
}
