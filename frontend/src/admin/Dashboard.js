import "./admin.css";

export function AdminDashboard() {

    const app = document.querySelector("#app");

    app.innerHTML = `

    <div class="dashboard">

        <header class="admin-header">

            <h1>Admin Dashboard</h1>

            <button class="primary-btn" id="logout">
                Logout
            </button>

        </header>

        <div class="admin-grid">

            <div class="admin-card">

                <h2>Projects</h2>

                <p>Manage all portfolio projects.</p>

                <div class="actions">
                    <button class="edit-btn" id="projectsBtn">
                        Manage
                    </button>
                </div>

            </div>

            <div class="admin-card">

                <h2>Skills</h2>

                <p>Manage skills section.</p>

                <div class="actions">
                    <button class="edit-btn" id="skillsBtn">
                        Manage
                    </button>
                </div>

            </div>

            <div class="admin-card">

                <h2>Experience</h2>

                <p>Manage experience section.</p>

                <div class="actions">
                    <button class="edit-btn" id="experienceBtn">
                        Manage
                    </button>
                </div>

            </div>

            <div class="admin-card">

                <h2>Messages</h2>

                <p>View contact messages.</p>

                <div class="actions">
                    <button class="primary-btn" id="messagesBtn">
                        View
                    </button>
                </div>

            </div>

        </div>

    </div>

    `;

    document
        .getElementById("logout")
        .addEventListener("click", () => {

            localStorage.removeItem("token");

            window.location.hash = "#admin-login";

        });

    const routes = {
        projectsBtn: "#admin-projects",
        skillsBtn: "#admin-skills",
        experienceBtn: "#admin-experience",
        messagesBtn: "#admin-messages"
    };

    Object.entries(routes).forEach(([buttonId, route]) => {
        document
            .getElementById(buttonId)
            .addEventListener("click", () => {
                window.location.hash = route;
            });
    });

}