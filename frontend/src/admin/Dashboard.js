import { getMessages, deleteMessage } from "../api/api.js";
import { getApiErrorMessage } from "../api/api.js";
import { createSubmissionGuard } from "../utils/submission.js";
import "./admin.css";

export function AdminDashboard() {

    const app = document.querySelector("#app");

    app.innerHTML = `
    <div class="admin-messages">

        <header class="admin-header">

            <div>
                <span class="page-eyebrow">Inbox</span>
                <h1>Contact Messages</h1>
                <p class="page-description">
                    Review messages submitted through your portfolio.
                </p>
            </div>

            <div class="header-actions">
                <button id="refreshBtn" class="refresh-btn">
                    <span>🔄</span>
                    Refresh
                </button>
                <button id="logoutBtn" class="primary-btn">
                    Logout
                </button>
            </div>

        </header>

        <div class="message-stats">
            <div class="stat-card">
                <h2 id="totalCount">0</h2>
                <p>Total Messages</p>
            </div>
        </div>

        <p id="messageStatus" class="management-status"
           role="status" aria-live="polite">Loading messages...</p>

        <div class="message-grid"></div>

    </div>
    `;

    const status = app.querySelector("#messageStatus");
    const grid = app.querySelector(".message-grid");
    const totalCount = app.querySelector("#totalCount");
    const refreshBtn = app.querySelector("#refreshBtn");
    const refreshIcon = refreshBtn.querySelector("span");
    const logoutBtn = app.querySelector("#logoutBtn");

    let messages = [];
    const submissionGuard = createSubmissionGuard();

    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        window.location.hash = "#admin-login";
    });

    async function loadMessages() {
        refreshBtn.disabled = true;
        refreshBtn.classList.add("loading");
        refreshIcon.textContent = "⏳";
        status.textContent = "Loading messages...";
        status.className = "management-status";
        grid.textContent = "";

        try {
            const data = await submissionGuard(async () => {
                return await getMessages();
            });

            messages = data;

            totalCount.textContent = messages.length;
            status.textContent =
                `${messages.length} ${messages.length === 1 ? "message" : "messages"}`;

            if (messages.length === 0) {
                const emptyState = document.createElement("div");
                emptyState.className = "message-empty";
                emptyState.innerHTML = `
                    <div class="message-empty-icon">
                        <i class="fa-solid fa-inbox" aria-hidden="true"></i>
                    </div>
                    <h2>Your inbox is clear</h2>
                    <p>New contact messages will appear here.</p>
                `;
                grid.appendChild(emptyState);
                return;
            }

            renderMessages(messages);
        } catch (error) {
            status.textContent = getApiErrorMessage(
                error,
                "Unable to load contact messages."
            );
            grid.textContent = "";
        } finally {
            refreshBtn.disabled = false;
            refreshBtn.classList.remove("loading");
            refreshIcon.textContent = "🔄";
        }
    }

    function renderMessages(list) {
        grid.textContent = "";

        list.forEach(msg => {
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

            const meta = document.createElement("div");
            meta.className = "message-meta";
            const created = msg.createdAt
                ? new Date(msg.createdAt).toLocaleString()
                : "Unknown date";
            meta.textContent = `Received: ${created}`;

            const deleteBtn = document.createElement("button");
            deleteBtn.className = "message-delete";
            deleteBtn.textContent = "Delete";
            deleteBtn.disabled = false;

            const actions = document.createElement("div");
            actions.className = "message-actions";
            actions.append(deleteBtn);

            card.append(name, subject, email, message, meta, actions);
            grid.appendChild(card);

            deleteBtn.addEventListener("click", async () => {
                const confirmed = window.confirm(
                    `Are you sure you want to delete the message from "${msg.name}"?`
                );
                if (!confirmed) {
                    return;
                }

                deleteBtn.disabled = true;
                deleteBtn.textContent = "Deleting...";

                try {
                    await submissionGuard(async () => {
                        await deleteMessage(msg.id);
                    });

                    card.style.opacity = "0";
                    card.style.transform = "scale(0.95)";
                    card.style.transition = "all 0.3s ease";

                    await new Promise(resolve => setTimeout(resolve, 300));

                    messages = messages.filter(m => m.id !== msg.id);
                    totalCount.textContent = messages.length;
                    status.textContent =
                        `${messages.length} ${messages.length === 1 ? "message" : "messages"}`;

                    if (messages.length === 0) {
                        grid.textContent = "";
                        const emptyState = document.createElement("div");
                        emptyState.className = "message-empty";
                        emptyState.innerHTML = `
                            <div class="message-empty-icon">
                                <i class="fa-solid fa-inbox" aria-hidden="true"></i>
                            </div>
                            <h2>Your inbox is clear</h2>
                            <p>New contact messages will appear here.</p>
                        `;
                        grid.appendChild(emptyState);
                    } else {
                        card.remove();
                    }

                    status.textContent = "Message deleted successfully.";
                    status.classList.add("contact-status--success");

                    setTimeout(() => {
                        status.textContent =
                            `${messages.length} ${messages.length === 1 ? "message" : "messages"}`;
                        status.classList.remove("contact-status--success");
                    }, 3000);

                } catch (error) {
                    status.textContent = getApiErrorMessage(
                        error,
                        "Unable to delete the message."
                    );
                    status.classList.add("contact-status--error");

                    setTimeout(() => {
                        status.textContent =
                            `${messages.length} ${messages.length === 1 ? "message" : "messages"}`;
                        status.classList.remove("contact-status--error");
                    }, 3000);
                } finally {
                    deleteBtn.disabled = false;
                    deleteBtn.textContent = "Delete";
                }
            });
        });
    }

    refreshBtn.addEventListener("click", loadMessages);

    loadMessages();

}
