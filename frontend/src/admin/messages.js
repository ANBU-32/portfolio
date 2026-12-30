import { getMessages } from "../api/api.js";
import { getApiErrorMessage } from "../api/api.js";
import "./admin.css";


export async function MessagesPage(){


    const app = document.querySelector("#app");


    app.innerHTML = `
        <div class="dashboard messages-page">
            <header class="admin-header">
                <div>
                    <span class="page-eyebrow">Inbox</span>
                    <h1>Contact Messages</h1>
                    <p class="page-description">
                        Review messages submitted through your portfolio.
                    </p>
                </div>
                <button id="back" class="secondary-btn">
                    Dashboard
                </button>
            </header>
            <p id="messageStatus" class="management-status"
               role="status" aria-live="polite">Loading messages...</p>
            <div class="message-grid"></div>
        </div>
    `;

    const status = app.querySelector("#messageStatus");
    const grid = app.querySelector(".message-grid");
    const backButton = app.querySelector("#back");
    backButton.onclick = () => {
        window.location.hash = "#admin-dashboard";
    };
    let messages;

    try {
        messages = await getMessages();
    } catch (error) {
        status.textContent = getApiErrorMessage(
            error,
            "Unable to load contact messages."
        );
        grid.textContent = "";
        return;
    }



    status.textContent =
        `${messages.length} ${messages.length === 1 ? "message" : "messages"}`;

    if (messages.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "message-state";
        emptyState.innerHTML = `
            <div class="message-state-icon">
                <i class="fa-solid fa-inbox" aria-hidden="true"></i>
            </div>
            <h2>Your inbox is clear</h2>
            <p>New contact messages will appear here.</p>
        `;
        grid.appendChild(emptyState);
    }

    messages.forEach(msg => {

        const card = document.createElement("div");
        card.className = "message-card";

        const name = document.createElement("h2");
        name.textContent = msg.name || "";

        const subject = document.createElement("p");
        subject.className = "message-subject";
        subject.textContent = msg.subject || "No subject";

        const email = document.createElement("a");
        email.className = "message-email";
        email.href = `mailto:${msg.email || ""}`;
        email.textContent = msg.email || "";

        const message = document.createElement("p");
        message.className = "message-body";
        message.textContent = msg.message || "";

        const reply = document.createElement("button");
        reply.className = "message-reply";
        reply.textContent = "Reply";
        reply.onclick = () => {
            window.location.href =
                `mailto:${msg.email || ""}?subject=${encodeURIComponent(
                    `Re: ${msg.subject || "Your portfolio enquiry"}`
                )}`;
        };

        const actions = document.createElement("div");
        actions.className = "message-actions";
        actions.append(reply);

        card.append(name, subject, email, message, actions);
        grid.appendChild(card);

    });


}