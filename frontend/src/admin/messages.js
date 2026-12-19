import { deleteMessage, getMessages } from "../api/api.js";
import { escapeHtml } from "../scripts/html.js";
import "./admin.css";

export async function MessagesPage() {
    const app = document.querySelector("#app");
    let messages;
    try {
        messages = await getMessages();
        if (!Array.isArray(messages)) throw new Error("Invalid messages response.");
    } catch (error) {
        console.error("Unable to load messages:", error);
        app.innerHTML = `<div class="dashboard"><p role="alert">Unable to load messages. Please try again.</p></div>`;
        return;
    }

    app.innerHTML = `
        <div class="dashboard">
            <header class="admin-header">
                <h1>Contact Messages</h1>
                <button id="back" class="secondary-btn">Dashboard</button>
            </header>
            <div class="admin-grid">
                ${messages.map(message => `
                    <article class="admin-card">
                        <h2>${escapeHtml(message.name)}</h2>
                        <p>Email: ${escapeHtml(message.email)}</p>
                        <p>Subject: ${escapeHtml(message.subject)}</p>
                        <p>${escapeHtml(message.message)}</p>
                        <p>${escapeHtml(message.createdAt)}</p>
                        <div class="actions">
                            <a class="edit-btn" href="mailto:${encodeURIComponent(message.email || "")}">Reply</a>
                            <button class="delete-btn" data-id="${escapeHtml(message.id)}">Delete</button>
                        </div>
                    </article>
                `).join("")}
            </div>
        </div>`;

    document.getElementById("back").onclick = () => { window.location.hash = "#admin/dashboard"; };
    document.querySelectorAll(".delete-btn").forEach(button => {
        button.onclick = async () => {
            if (!window.confirm("Delete this message?")) return;
            try {
                await deleteMessage(button.dataset.id);
                await MessagesPage();
            } catch (error) {
                console.error("Unable to delete message:", error);
                window.alert("Unable to delete this message. Please try again.");
            }
        };
    });
}
