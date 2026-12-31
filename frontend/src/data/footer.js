export function initFooter() {

    const button = document.getElementById("backToTop");

    if (!button) return;

    button.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    });

}
export function Footer() {
    return `
<footer class="footer">

    <div class="footer-container">

        <div class="footer-brand">

            <h2>Anbuselvan V</h2>

            <p>Full Stack Developer</p>

            <span>
                I build web applications with Spring Boot, JavaScript,
                React, Node.js, and PostgreSQL.
            </span>

        </div>

        <div class="footer-links">

            <h3>Quick Links</h3>

            <ul>

                <li><a href="#home">Home</a></li>

                <li><a href="#about">About</a></li>

                <li><a href="#skills">Skills</a></li>

                <li><a href="#services">Services</a></li>

                <li><a href="#experience">Experience</a></li>

                <li><a href="#projects">Projects</a></li>

                <li><a href="#contact">Contact</a></li>

            </ul>

        </div>

        <div class="footer-social">

            <h3>Connect</h3>

            <div class="footer-icons">

                <a
                    href="https://www.linkedin.com/in/anbuselvan-v-6b249a2b6/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn">

                    <i class="fa-brands fa-linkedin"></i>

                </a>

                <a
                    href="https://github.com/ANBU-32"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub">

                    <i class="fa-brands fa-github"></i>

                </a>

                <a
                    href="mailto:anbumr983@gmail.com"
                    aria-label="Email">

                    <i class="fa-solid fa-envelope"></i>

                </a>

            </div>

        </div>

    </div>

    <div class="footer-bottom">

        <p>
            &copy; 2026 Anbuselvan V. All rights reserved.
        </p>

        <button
            class="back-to-top"
            id="backToTop"
            aria-label="Back to Top">

            <i class="fa-solid fa-arrow-up"></i>

        </button>

    </div>

</footer>
`;
}
