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
                    <button class="edit-btn" data-route="projects">
                        Manage
                    </button>
                </div>

            </div>

            <div class="admin-card">

                <h2>Skills</h2>

                <p>Manage skills section.</p>

                <div class="actions">
                    <button class="edit-btn" data-route="skills">
                        Manage
                    </button>
                </div>

            </div>

            <div class="admin-card">

                <h2>Experience</h2>

                <p>Manage experience section.</p>

                <div class="actions">
                    <button class="edit-btn" data-route="experience">
                        Manage
                    </button>
                </div>

            </div>

            <div class="admin-card">

                <h2>Messages</h2>

                <p>View contact messages.</p>

                <div class="actions">
                    <button class="primary-btn" data-route="messages">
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

            sessionStorage.removeItem("token");
            localStorage.removeItem("token");

            window.location.hash = "#admin/login";

        });

    document.querySelectorAll("[data-route]").forEach(button => {
        button.addEventListener("click", () => {
            window.location.hash = `#admin/${button.dataset.route}`;
        });
    });

}