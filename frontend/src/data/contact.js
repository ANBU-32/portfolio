import { getApiErrorMessage, sendMessage } from "../api/api.js";
import { createSubmissionGuard } from "../utils/submission.js";

const TURNSTILE_SCRIPT_URL =
    "https://challenges.cloudflare.com/turnstile/v0/api.js";

const contactItems = [
    {
        icon: "fa-solid fa-envelope",
        title: "Email",
        value: "anbumr983@gmail.com",
        href: "mailto:anbumr983@gmail.com"
    },
    {
        icon: "fa-brands fa-linkedin",
        title: "LinkedIn",
        value: "linkedin.com/in/anbuselvan-v-6b249a2b6/",
        href: "https://www.linkedin.com/in/anbuselvan-v-6b249a2b6/",
        external: true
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
                <h2>Let’s Discuss Your Project</h2>
                <p>
                    I’m open to discussing new opportunities, freelance
                    projects, internships, or full-time roles. You can reach me
                    through the contact details or form below.
                </p>
            </div>

            <div class="contact-container">
                <div class="contact-info">
                    ${contactItems.map(contactCard).join("")}

                    <div class="social-links" aria-label="Social links">
                        <a href="https://www.linkedin.com/in/anbuselvan-v-6b249a2b6/"
                           target="_blank"
                           rel="noopener noreferrer"
                           aria-label="LinkedIn">
                            <i class="fa-brands fa-linkedin"></i>
                        </a>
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
                                   maxlength="100"
                                   required
                                   placeholder="John Doe">
                            <label for="contactName">Your Name</label>
                        </div>

                        <div class="input-group">
                            <input id="contactEmail"
                                   name="email"
                                   type="email"
                                   autocomplete="email"
                                   maxlength="254"
                                   required
                                   placeholder="you@example.com">
                            <label for="contactEmail">Email Address</label>
                        </div>

                        <div class="input-group">
                            <input id="contactSubject"
                                   name="subject"
                                   type="text"
                                   maxlength="200"
                                   required
                                   placeholder="Project inquiry">
                            <label for="contactSubject">Subject</label>
                        </div>

                        <div class="input-group">
                            <textarea id="contactMessage"
                                      name="message"
                                      rows="7"
                                      maxlength="5000"
                                      required
                                      placeholder="Tell me about your project..."></textarea>
                            <label for="contactMessage">Your Message</label>
                        </div>

                        <div style="position:absolute;left:-9999px;opacity:0;" aria-hidden="true">
                            <label for="contactHoneypot">Leave this field empty</label>
                            <input id="contactHoneypot" name="honeypot" type="text" tabindex="-1" autocomplete="off">
                        </div>

                        <div id="turnstileContainer" class="turnstile-container" aria-label="Spam verification"></div>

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
    const turnstileSiteKey = import.meta.env?.VITE_TURNSTILE_SITE_KEY?.trim();
    const turnstile = turnstileSiteKey
        ? createTurnstile({
            siteKey: turnstileSiteKey,
            container: document.getElementById("turnstileContainer")
        })
        : null;

    bindContactFormSubmission({
        form,
        status,
        button,
        buttonText,
        getTurnstileToken: turnstile?.getToken,
        resetTurnstile: turnstile?.reset
    });
}

export function bindContactFormSubmission({
    form,
    status,
    button,
    buttonText,
    sendMessageFn = sendMessage,
    formDataFactory = target => new FormData(target),
    getTurnstileToken = () => null,
    resetTurnstile = () => {}
}) {
    const submissionGuard = createSubmissionGuard();

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        const data = Object.fromEntries(formDataFactory(form));
        const name = normalizeContactName(data.name);
        if (!name) {
            status.textContent = "Please enter a valid name using letters and reasonable name characters.";
            status.className = "contact-status";
            status.classList.add("contact-status--error");
            return;
        }
        data.name = name;
        const turnstileToken = getTurnstileToken();
        if (turnstileToken === false) {
            status.textContent = "Please complete the spam verification.";
            status.className = "contact-status";
            status.classList.add("contact-status--error");
            return;
        }
        if (turnstileToken) {
            data.turnstileToken = turnstileToken;
        }

        await submissionGuard(async () => {
            await submitContactForm({
                data,
                form,
                status,
                button,
                buttonText,
                sendMessageFn,
                resetTurnstile
            });
        });
    });
}

export function createTurnstile({ siteKey, container, windowObject = window }) {
    let token = null;
    let widgetId = null;

    const render = () => {
        widgetId = windowObject.turnstile.render(container, {
            sitekey: siteKey,
            callback: value => { token = value; },
            "expired-callback": () => { token = null; },
            "error-callback": () => { token = null; }
        });
    };

    if (windowObject.turnstile) {
        render();
    } else {
        const existing = document.querySelector(`script[src="${TURNSTILE_SCRIPT_URL}"]`);
        const script = existing || document.createElement("script");
        if (!existing) {
            script.src = TURNSTILE_SCRIPT_URL;
            script.async = true;
            script.defer = true;
            document.head.appendChild(script);
        }
        script.addEventListener("load", render, { once: true });
    }

    return {
        getToken: () => token || false,
        reset: () => {
            token = null;
            if (widgetId !== null) {
                windowObject.turnstile.reset(widgetId);
            }
        }
    };
}

export function normalizeContactName(value) {
    if (typeof value !== "string") return null;
    const name = value.trim();
    if (!name || !/[\p{L}]/u.test(name) || !/^[\p{L}\p{M}]+(?:[ '\u2019-][\p{L}\p{M}]+)*$/u.test(name)) {
        return null;
    }
    return name;
}

export async function submitContactForm({
    data,
    form,
    status,
    button,
    buttonText,
    sendMessageFn = sendMessage,
    resetTurnstile = () => {}
}) {
    const originalText = buttonText.textContent;

    button.disabled = true;
    buttonText.textContent = "Sending...";
    status.textContent = "";
    status.className = "contact-status";

    try {
        await sendMessageFn(data);
        form.reset();
        resetTurnstile();
        status.textContent = "Your message has been sent successfully.";
        status.classList.add("contact-status--success");
    } catch (error) {
        status.textContent = getApiErrorMessage(
            error,
            "Unable to send your message."
        );
        status.classList.add("contact-status--error");
    } finally {
        button.disabled = false;
        buttonText.textContent = originalText;
    }
}

