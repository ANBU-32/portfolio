import { sendMessage } from "../api/api.js";

const contactItems = [
    {
        icon: "fa-solid fa-envelope",
        title: "Email",
        value: "anbumr983@gmail.com",
        href: "mailto:anbumr983@gmail.com"
    },
    {
        icon: "fa-solid fa-phone",
        title: "Phone",
        value: "+91 6374242482",
        href: "tel:+916374242482"
    },
    {
        icon: "fa-solid fa-location-dot",
        title: "Location",
        value: "Chennai, Tamil Nadu"
    },
    {
        icon: "fa-brands fa-github",
        title: "GitHub",
        value: "github.com/ANBU-32",
        href: "https://github.com/ANBU-32",
        external: true
    }
];

const contactCard = ({ icon, title, value, href, external }) => {
    const valueMarkup = href
        ? `<a href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${value}</a>`
        : `<p>${value}</p>`;

    return `
        <div class="contact-card">
            <div class="contact-icon" aria-hidden="true">
                <i class="${icon}"></i>
            </div>
            <div class="contact-details">
                <h3>${title}</h3>
                ${valueMarkup}
            </div>
        </div>
    `;
};

export function Contact() {
    return `
        <section class="contact" id="contact">
            <div class="section-header">
                <span>GET IN TOUCH</span>
                <h1>Let's Build Something Amazing</h1>
                <p>
                    I'm always open to discussing new opportunities,
                    freelance projects, internships, or full-time roles.
                    Feel free to reach out anytime.
                </p>
            </div>

            <div class="contact-container">
                <div class="contact-info">
                    ${contactItems.map(contactCard).join("")}

                    <div class="social-links" aria-label="Social links">
                        <a href="https://github.com/ANBU-32"
                           target="_blank"
                           rel="noopener noreferrer"
                           aria-label="GitHub">
                            <i class="fa-brands fa-github"></i>
                        </a>
                        <a href="mailto:anbumr983@gmail.com"
                           aria-label="Email">
                            <i class="fa-solid fa-envelope"></i>
                        </a>
                    </div>
                </div>

                <div class="contact-form">
                    <form id="contactForm">
                        <div class="input-group">
                            <input id="contactName"
                                   name="name"
                                   type="text"
                                   autocomplete="name"
                                   required
                                   placeholder=" ">
                            <label for="contactName">Your Name</label>
                        </div>

                        <div class="input-group">
                            <input id="contactEmail"
                                   name="email"
                                   type="email"
                                   autocomplete="email"
                                   required
                                   placeholder=" ">
                            <label for="contactEmail">Email Address</label>
                        </div>

                        <div class="input-group">
                            <input id="contactSubject"
                                   name="subject"
                                   type="text"
                                   required
                                   placeholder=" ">
                            <label for="contactSubject">Subject</label>
                        </div>

                        <div class="input-group">
                            <textarea id="contactMessage"
                                      name="message"
                                      rows="7"
                                      required
                                      placeholder=" "></textarea>
                            <label for="contactMessage">Your Message</label>
                        </div>

                        <button type="submit" class="send-btn">
                            <span>Send Message</span>
                            <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
                        </button>

                        <p id="contactStatus"
                           class="contact-status"
                           role="status"
                           aria-live="polite"></p>
                    </form>
                </div>
            </div>
        </section>
    `;
}

export function initContact() {
    const form = document.getElementById("contactForm");

    if (!form) {
        return;
    }

    const status = document.getElementById("contactStatus");
    const button = form.querySelector(".send-btn");
    const buttonText = button.querySelector("span");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const data = Object.fromEntries(new FormData(form));
        const originalText = buttonText.textContent;

        button.disabled = true;
        buttonText.textContent = "Sending...";
        status.textContent = "";
        status.className = "contact-status";

        try {
            await sendMessage(data);
            form.reset();
            status.textContent = "Your message has been sent successfully.";
            status.classList.add("contact-status--success");
        } catch (error) {
            status.textContent =
                "Unable to send your message. Please try again.";
            status.classList.add("contact-status--error");
            console.error("Contact form submission failed:", error);
        } finally {
            button.disabled = false;
            buttonText.textContent = originalText;
        }
    });
}
