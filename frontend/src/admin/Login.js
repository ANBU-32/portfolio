import API_BASE_URL, { getApiErrorMessage } from "../api/api.js";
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
                        autocomplete="username"
                        required
                    >

                    <label for="password">Password</label>
                    <div class="password-input-wrapper">
                        <input
                            type="password"
                            id="password"
                            placeholder="Password"
                            autocomplete="current-password"
                            required
                        >
                        <button
                            type="button"
                            id="togglePassword"
                            aria-label="Toggle password visibility"
                            aria-pressed="false"
                            class="password-toggle"
                        >
                            <span class="toggle-icon">👁️</span>
                            <span class="sr-only">Show password</span>
                        </button>
                    </div>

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
    const passwordInput = document.getElementById("password");
    const toggleBtn = document.getElementById("togglePassword");
    const toggleIcon = document.getElementById("togglePassword").querySelector(".toggle-icon");

    let passwordVisible = false;

    toggleBtn.addEventListener("click", () => {
        passwordVisible = !passwordVisible;
        passwordInput.type = passwordVisible ? "text" : "password";
        toggleIcon.textContent = passwordVisible ? "🙈" : "👁️";
        toggleBtn.setAttribute(
            "aria-label",
            passwordVisible ? "Hide password" : "Show password"
        );
        toggleBtn.setAttribute("aria-pressed", passwordVisible ? "true" : "false");
        toggleBtn.querySelector(".sr-only").textContent = passwordVisible
            ? "Hide password"
            : "Show password";
    });

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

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

            const contentType = response.headers.get("content-type");
            const data = contentType?.includes("application/json")
                ? await response.json()
                : {};

            if (!response.ok) {

                error.textContent = getApiErrorMessage(
                    { status: response.status, message: data.message },
                    "Invalid username or password"
                );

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

            localStorage.setItem("token", data.token);

            window.location.hash = "#admin-dashboard";

        } catch (err) {

            error.textContent = getApiErrorMessage(
                err,
                "Cannot connect to backend server."
            );

            loginBtn.disabled = false;
            loginBtn.textContent = "Login";

        }

    });

}
