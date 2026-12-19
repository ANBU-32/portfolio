import API_BASE_URL from "../api/api.js";
import "./admin.css";

export function AdminLogin() {

    const app = document.querySelector("#app");

    app.innerHTML = `
        <div class="login-page">
            <div class="login-box">

                <h1>Admin Login</h1>

                <form id="loginForm">

                    <label for="username">Username</label>
                    <input
                        type="text"
                        id="username"
                        placeholder="Username"
                        maxlength="100"
                        autocomplete="username"
                        required
                    >

                    <label for="password">Password</label>
                    <input
                        type="password"
                        id="password"
                        placeholder="Password"
                        maxlength="200"
                        autocomplete="current-password"
                        required
                    >

                    <button id="loginBtn" type="submit">
                        Login
                    </button>

                    <p id="error" role="alert" aria-live="polite"></p>

                </form>

            </div>
        </div>
    `;

    const form = document.getElementById("loginForm");
    const error = document.getElementById("error");
    const loginBtn = document.getElementById("loginBtn");

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        error.textContent = "";

        loginBtn.disabled = true;
        loginBtn.textContent = "Logging in...";

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        try {

            const response = await fetch(`${API_BASE_URL}/auth/login`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    username,
                    password
                })

            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {

                error.textContent =
                    data.detail || data.message || "Invalid username or password";

                loginBtn.disabled = false;
                loginBtn.textContent = "Login";

                return;
            }

            if (!data.token) {

                error.textContent = "Token not received from server.";

                loginBtn.disabled = false;
                loginBtn.textContent = "Login";

                return;
            }

            localStorage.removeItem("token");
            sessionStorage.setItem("token", data.token);

            window.location.hash = "#admin/dashboard";

        } catch (err) {

            console.error(err);

            error.textContent =
                "Cannot connect to backend server.";

            loginBtn.disabled = false;
            loginBtn.textContent = "Login";

        }

    });

}