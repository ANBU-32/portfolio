# Anbuselvan V - Portfolio

A Vite-based portfolio frontend and Spring Boot/MongoDB API with an admin area for managing projects, skills, experience, and contact messages.

## Requirements

- Node.js 20.19+ or 22.12+
- Java 21
- MongoDB (local or Atlas)

## Local setup

1. Copy `.env.example` to `.env` and set `MONGODB_URI`, a unique `JWT_SECRET` (at least 32 bytes), and the admin bootstrap credentials. Keep `.env` private and never commit it.
2. Load the variables in the shell that starts both apps (for example, `set -a; . ./.env; set +a`). `ADMIN_USERNAME` and `ADMIN_PASSWORD` create or reset that admin account on startup; remove them after rotation/bootstrap so they are not kept in the deployment environment.
3. Start the API:

   ```sh
   cd backend/portfolio-backend
   ./mvnw spring-boot:run
   ```

4. In another terminal, install and start the frontend:

   ```sh
   cd frontend
   npm ci
   npm run dev
   ```

The local frontend origin is allowed by default at `http://localhost:5173`. Set `APP_CORS_ALLOWED_ORIGINS` to a comma-separated list of exact frontend origins for deployment. Set `VITE_API_BASE_URL` to the deployed API URL before building the frontend.

## Security notes

- Public API access is limited to portfolio reads, contact-message submission, and login. Content changes and contact-message access require an administrator token.
- Configure MongoDB and JWT credentials through environment variables; the backend fails startup when the JWT secret is missing or too short.
- Rotate any credentials that were previously committed, including the MongoDB user password, and review/rewrite repository history as appropriate. Removing a credential from the current files does not invalidate it or remove it from old commits.
