export function Navbar() {

return `

<header class="navbar">

    <nav class="nav-container">


        <a class="logo" href="#home" aria-label="Anbuselvan V home">
            AV
        </a>

        <button
            class="nav-toggle"
            id="navToggle"
            type="button"
            aria-label="Toggle navigation"
            aria-controls="navLinks"
            aria-expanded="false">
            <span></span>
            <span></span>
            <span></span>
        </button>


        <ul class="nav-links" id="navLinks">

            <li>
                <a href="#home">Home</a>
            </li>

            <li>
                <a href="#about">About</a>
            </li>

            <li>
                <a href="#skills">Skills</a>
            </li>

            <li>
                <a href="#services">Services</a>
            </li>

            <li>
                <a href="#projects">Projects</a>
            </li>

            <li>
                <a href="#experience">Experience</a>
            </li>

            <li>
                <a href="#contact">Contact</a>
            </li>

        </ul>


        <a 
            href="mailto:anbumr983@gmail.com" 
            class="nav-btn">

            Hire Me

        </a>


    </nav>

</header>

`;

}

let navbarController;

export function initNavbar() {
    const toggle = document.getElementById("navToggle");
    const links = document.getElementById("navLinks");

    if (!toggle || !links) {
        return;
    }

    navbarController?.abort();
    const controller = new AbortController();
    navbarController = controller;

    const closeMenu = () => {
        toggle.setAttribute("aria-expanded", "false");
        links.classList.remove("nav-links--open");
    };

    toggle.addEventListener("click", () => {
        const isOpen = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!isOpen));
        links.classList.toggle("nav-links--open", !isOpen);
    }, { signal: controller.signal });

    links.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu, {
            signal: controller.signal
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
            toggle.focus();
        }
    }, { signal: controller.signal });
}