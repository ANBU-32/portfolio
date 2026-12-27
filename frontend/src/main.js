import { MessagesPage } from "./admin/messages.js";
import { ExperiencePage } from "./admin/experience.js";
import { SkillsPage } from "./admin/skills.js";
import { ProjectsPage } from "./admin/projects.js";
import { AdminLogin } from "./admin/login.js";
import { AdminDashboard } from "./admin/dashboard.js";
import "./styles/global.css";
import "./styles/navbar.css";
import "./styles/hero.css";
import "./styles/about.css";
import "./styles/projects.css";
import "./styles/contact.css";
import "./styles/footer.css";
import "./styles/experience.css";
import "./styles/services.css";

import "@fortawesome/fontawesome-free/css/all.min.css";
import { Navbar } from "./components/Navbar/navbar";
import { Hero } from "./components/Hero/hero";
import { About } from "./components/About/about";

import { initParticles } from "./scripts/particles";
import { initAnimations } from "./scripts/animation";
import { initLenis } from "./scripts/lenis";
import "./styles/skills.css";
import { Skills } from "./components/Skills/skills";
import { initTiltCards } from "./scripts/utils";
import { Projects } from "./components/Projects/projects";
import { Contact, initContact } from "./data/contact";
import { Footer } from "./data/footer";
import { initFooter } from "./data/footer";
import { Experience } from "./components/Experience/experience.js";
import { Services } from "./components/Services/services.js";
import { guardAdminRoute } from "./admin/adminRoute.js";


document.querySelector("#app").innerHTML = `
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

initParticles();
initAnimations();
initLenis();
initTiltCards();
initFooter();
initContact();
function handleAdminRoute(){

    const route = window.location.hash;

    if (!guardAdminRoute(route, localStorage, window.location)) {
        return true;
    }


    if(route === "#login"){

        AdminLogin();

        return true;

    }


    if(route === "#dashboard"){

        const token = localStorage.getItem("token");


        if(token){

            AdminDashboard();

        }
        else{

            window.location.hash = "#login";

        }


        return true;

    }


    if(route === "#projects"){

        ProjectsPage();

        return true;

    }

    if(route === "#skills"){

    SkillsPage();

    return true;

}
if(route === "#experience"){

    ExperiencePage();

    return true;

}

if(route === "#messages"){

    MessagesPage();

    return true;

}


    return false;

}



window.addEventListener(
    "hashchange",
    handleAdminRoute
);


handleAdminRoute();