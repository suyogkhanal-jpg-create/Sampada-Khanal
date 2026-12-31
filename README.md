# Sampada Khanal — Portfolio

A responsive personal portfolio with a React/Vite public site, an Express/MongoDB REST API, and a protected admin workspace. Portfolio content is loaded from MongoDB and can be maintained at `/admin/dashboard`.

## Stack

- **Frontend:** React, Vite, React Router, Tailwind CSS with a bespoke responsive design system, Framer Motion, Lucide React, React Hook Form, Zod, and Recharts.
- **Backend:** Node.js, Express, Mongoose, MongoDB, JWT in an HTTP-only cookie, bcrypt, Multer, Helmet, CORS, and rate limiting.
- **Hosting:** Vercel (frontend), Render (API), MongoDB Atlas (database).

## Run locally

Requirements: Node.js 20 or newer, npm, and a local MongoDB instance or MongoDB Atlas URI.

1. In VS Code, open the project folder and open **Terminal → New Terminal**.
2. Install the root and workspace dependencies:

   ```powershell
   npm install
   ```

3. Create the backend environment file and edit its values:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

   Set `MONGODB_URI` to your database, `JWT_SECRET` to a cryptographically random value of at least 32 characters, and `ADMIN_EMAIL` / `ADMIN_PASSWORD` to your chosen administrator credentials. Use a unique password of at least 12 characters. Keep `FRONTEND_URL=http://localhost:5173` for local development.

4. Create the first administrator and insert the supplied editable starter content:

   ```powershell
   npm run seed:admin
   ```

   The seed command is safe to run again: it will not reset an existing admin password or overwrite existing content. Starter projects are explicitly marked as examples; replace them with real work before sharing the site.

5. Start the frontend and API together:

   ```powershell
   npm run dev
   ```

   Open **http://localhost:5173** for the portfolio and **http://localhost:5173/admin/login** for administration. The local API is at **http://localhost:5000/api**. Press `Ctrl+C` in the terminal to stop both services.

### Useful commands

```powershell
npm run dev             # Start frontend and backend
npm run build           # Build the frontend for production
npm start               # Start the backend in production mode
npm run seed:admin      # Safely create the first administrator and starter content
```

If you change the administrator password using the dashboard, active sessions are invalidated and you will be asked to sign in again.

## Environment variables

Copy `backend/.env.example` to `backend/.env` for local development. The file is ignored by Git.

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Use `development` locally and `production` when deployed. |
| `PORT` | API listener port; hosting providers commonly assign this automatically. |
| `MONGODB_URI` | MongoDB connection string. Never expose it in frontend variables. |
| `JWT_SECRET` | Random signing secret, at least 32 characters. Never expose it in frontend variables. |
| `JWT_EXPIRES_IN` | JWT lifetime, such as `1d`. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | First-admin seed credentials. Do not commit the values. |
| `FRONTEND_URL` | Exact allowed frontend origin; comma-separated origins are supported. |
| `COOKIE_DOMAIN` | Optional cookie domain. Usually leave blank; configure only for your own domain. |
| `UPLOAD_DIR` | Upload storage directory. Defaults to `backend/uploads` for local development. |
| `VITE_API_URL` | Frontend build-time API origin. Leave blank locally to use the Vite proxy. |

## Deploy

### 1. MongoDB Atlas

Create a database and a database user with access only to that database. Put the connection string in the backend host's `MONGODB_URI` secret. Configure Atlas network access for the backend host's outbound IPs; avoid opening database access to the entire internet where possible.

### 2. Backend on Render

Create a Render Web Service from this repository using the checked-in `backend/render.yaml` blueprint, or configure the service manually:

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/api/health`

Set `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `NODE_ENV=production` as Render environment variables. Set `FRONTEND_URL` to the exact production frontend origin (no trailing slash). Keep secrets in Render's environment settings, not in source control. The included Render blueprint mounts a persistent upload disk at `/var/data`; retain `UPLOAD_DIR=/var/data/uploads` when creating the service. Run `npm run seed:admin` once from the backend service shell after its environment is configured.

### 3. Frontend on Vercel

Import the repository into Vercel and set the project root to `frontend` (or use the repository root with the Vite framework preset and `frontend` as the root directory). Vercel uses `frontend/vercel.json` to route client-side paths such as `/admin/login`.

Set the build-time variable `VITE_API_URL` to the API origin, for example `https://api.example.com`, and redeploy. Configure the backend's `FRONTEND_URL` to the frontend's production origin. For reliable cookie authentication across browsers, serve the frontend and API on HTTPS hostnames under the same registrable domain (for example `www.example.com` and `api.example.com`); the API sets secure, HTTP-only cookies in production.

### 4. Verify production

- Open `/api/health` on the backend and confirm it reports `{"status":"ok"}`.
- Load the deployed portfolio and confirm its content comes from the API.
- Sign in at `/admin/login`, update a harmless profile field, and verify it appears on the public site.
- Send a test contact message and confirm it appears in the protected Messages view.
- Confirm that deployed environment variables contain no placeholder secrets and the Atlas user is least-privileged.

## Admin and API

The first administrator is created by the backend seed command; credentials are never included in frontend source. The login endpoint sets a signed HTTP-only cookie. Admin routes require a valid admin role, write requests require the app's custom request header, and sensitive endpoints are rate-limited. Passwords are hashed with bcrypt and password changes invalidate existing JWT sessions.

Public API routes include `GET /api/portfolio`, `GET /api/skills`, `GET /api/education`, `GET /api/projects`, `GET /api/interests`, and `POST /api/contact`. The admin API includes authentication, portfolio and collection CRUD, message management, dashboard statistics, and validated image/PDF upload routes. API errors return explicit JSON messages; uploaded images and CVs are served from `/uploads`.

## Project structure

```text
frontend/
  src/
    components/       Shared public UI
    hooks/            Portfolio data hook
    pages/            Public page and admin pages
    services/         API and asset helpers
    styles/           Responsive public and admin styles
backend/
  config/             Database connection
  controllers/        Authentication, content, and upload handlers
  middleware/         Authentication, validation, uploads, and errors
  models/             Mongoose schemas
  routes/             REST API routes
  scripts/            First-admin and starter-content seed
  uploads/            Local development uploads (ignored by Git)
```
