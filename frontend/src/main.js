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

import { guardAdminRoute } from "./admin/adminRoute.js";
import { Navbar, initNavbar } from "./components/Navbar/navbar";
import { Hero } from "./components/Hero/hero";
import { About } from "./components/About/about";
import { Skills } from "./components/Skills/skills";
import { Projects } from "./components/Projects/projects";
import { Contact, initContact } from "./data/contact";
import { Footer, initFooter } from "./data/footer";
import { Experience } from "./components/Experience/Experience.js";
import { Services } from "./components/Services/services.js";
import { createRouteHandler, classifyRoute } from "./routes.js";
import { initTiltCards } from "./scripts/utils";

const app = document.querySelector("#app");
const adminPageLoaders = {
    login: () => import("./admin/Login.js"),
    dashboard: () => import("./admin/Dashboard.js"),
    projects: () => import("./admin/projects.js"),
    skills: () => import("./admin/skills.js"),
    experience: () => import("./admin/experience.js"),
    messages: () => import("./admin/messages.js")
};

let pageVersion = 0;
let animationCleanup;
let lenisCleanup;
let particlesCleanup;
let tiltCleanup;
let particleIdleHandle;
let particleIdleKind;

function isPublicRoute() {
    return classifyRoute(window.location.hash).kind === "public";
}

function cancelParticleIdleLoad() {
    if (particleIdleHandle === undefined) return;
    if (particleIdleKind === "idle" && window.cancelIdleCallback) {
        window.cancelIdleCallback(particleIdleHandle);
    } else {
        clearTimeout(particleIdleHandle);
    }
    particleIdleHandle = undefined;
}

function stopPublicEffects() {
    cancelParticleIdleLoad();
    animationCleanup?.();
    lenisCleanup?.();
    particlesCleanup?.();
    tiltCleanup?.();
    animationCleanup = undefined;
    lenisCleanup = undefined;
    particlesCleanup = undefined;
    tiltCleanup = undefined;
}

function startPublicEffects(version) {
    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    tiltCleanup = initTiltCards();

    if (prefersReducedMotion) return;

    import("./scripts/animation.js").then(({ initAnimations }) => {
        if (version !== pageVersion || !isPublicRoute()) return;
        animationCleanup = initAnimations();
    }).catch(() => {});

    import("./scripts/lenis.js").then(({ initLenis }) => {
        if (version !== pageVersion || !isPublicRoute()) return;
        return initLenis().then(cleanup => {
            if (version !== pageVersion || !isPublicRoute()) {
                cleanup();
                return;
            }
            lenisCleanup = cleanup;
        });
    }).catch(() => {});

    const loadParticles = () => {
        particleIdleHandle = undefined;
        if (version !== pageVersion || !isPublicRoute()) return;
        import("./scripts/particles.js").then(({ initParticles }) => {
            if (version !== pageVersion || !isPublicRoute()) return;
            return initParticles().then(cleanup => {
                if (version !== pageVersion || !isPublicRoute()) {
                    cleanup();
                    return;
                }
                particlesCleanup = cleanup;
            });
        }).catch(() => {});
    };

    if (window.requestIdleCallback) {
        particleIdleKind = "idle";
        particleIdleHandle = window.requestIdleCallback(loadParticles, {
            timeout: 2500
        });
    } else {
        particleIdleKind = "timeout";
        particleIdleHandle = window.setTimeout(loadParticles, 1200);
    }
}

function renderPublicPage() {
    const version = ++pageVersion;
    stopPublicEffects();
    app.innerHTML = `
        <a class="skip-link" href="#main-content">Skip to main content</a>
        ${Navbar()}
        <main id="main-content" tabindex="-1">
        ${Hero()}
        ${About()}
        ${Skills()}
        ${Services()}
        ${Projects()}
        ${Experience()}
        ${Contact()}
        </main>
        ${Footer()}
    `;

    initNavbar();
    initFooter();
    initContact();
    startPublicEffects(version);
}

async function renderAdmin(target) {
    const version = ++pageVersion;
    stopPublicEffects();
    const requestedHash = window.location.hash;
    const loadPage = adminPageLoaders[target];
    if (!loadPage) return;

    let pageModule;
    try {
        pageModule = await loadPage();
    } catch {
        if (version === pageVersion && window.location.hash === requestedHash) {
            app.innerHTML = '<p role="status">Unable to load this admin page. Please try again.</p>';
        }
        return;
    }
    if (
        version !== pageVersion ||
        window.location.hash !== requestedHash ||
        !guardAdminRoute(requestedHash, localStorage, window.location)
    ) {
        return;
    }

    const pageName = {
        login: "AdminLogin",
        dashboard: "AdminDashboard",
        projects: "ProjectsPage",
        skills: "SkillsPage",
        experience: "ExperiencePage",
        messages: "MessagesPage"
    }[target];
    pageModule[pageName]();
}

const handleRoute = createRouteHandler({
    location: window.location,
    storage: localStorage,
    guardAdminRoute,
    renderPublicPage,
    renderAdmin,
    scrollPublicTarget: target => {
        document.getElementById(target)?.scrollIntoView({ block: "start" });
    }
});

window.addEventListener("hashchange", handleRoute);
handleRoute();
