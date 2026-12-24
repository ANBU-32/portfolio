import { getMessages } from "../api/api.js";
import "./admin.css";


export async function MessagesPage(){


    const app = document.querySelector("#app");


    let messages;

    try {
        messages = await getMessages();
    } catch (error) {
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
                        <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
                        Dashboard
                    </button>
                </header>

                <div class="message-state message-state--error">
                    <div class="message-state-icon">
                        <i class="fa-solid fa-lock" aria-hidden="true"></i>
                    </div>
                    <h2>Administrator access required</h2>
                    <p>
                        Sign in to view and manage contact messages.
                    </p>
                    <button id="login" class="primary-btn">Go to login</button>
                </div>
            </div>
        `;

        document.getElementById("back").onclick = () => {
            window.location.hash = "#dashboard";
        };

        document.getElementById("login").onclick = () => {
            window.location.hash = "#login";
        };

        return;
    }



    app.innerHTML = `

        <div class="dashboard messages-page">
            <header class="admin-header">
                <div>
                    <span class="page-eyebrow">Inbox</span>
                    <h1>Contact Messages</h1>
                    <p class="page-description">
                        Review and respond to portfolio enquiries.
                    </p>
                </div>
                <button id="back" class="secondary-btn">
                    <i class="fa-solid fa-arrow-left" aria-hidden="true"></i>
                    Dashboard
                </button>
            </header>

            <div class="message-summary">
                <span id="messageCount">0 messages</span>
            </div>
            <div class="message-grid"></div>
        </div>

    `;


    const grid = app.querySelector(".message-grid");
    const count = app.querySelector("#messageCount");
    count.textContent =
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


    document
    .getElementById("back")
    .onclick=()=>{

        window.location.hash="#dashboard";

    };


}