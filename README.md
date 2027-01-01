<img width="1906" height="970" alt="image" src="https://github.com/user-attachments/assets/35fff2d6-4f74-4160-a801-6a3c7ff6dd43" />

#Live link
https://medicore.t-vishwateja3.workers.dev/

# MediCore — Patient Management System

A learning/portfolio full-stack application built with FastAPI, PostgreSQL, SQLAlchemy, React, Tailwind CSS, JWT authentication, appointments, dashboard analytics and PDF reports.

## 1. Prerequisites

Install:
- Python 3.11 or newer
- Node.js 20 or newer (includes npm)
- Docker Desktop (recommended for PostgreSQL)
- VS Code

## 2. Start PostgreSQL

From the project root:

```bash
docker compose up -d db
```

PostgreSQL is available at `localhost:5432`.
Database: `pms`; user: `pms_user`; password: `change_this_password`.

For anything beyond local development, change the database password and keep it out of source control.

## 3. Set up the backend

Open a terminal:

```bash
cd backend
python -m venv .venv
```

Windows PowerShell:
```powershell
.\.venv\Scripts\Activate.ps1
```

Windows CMD:
```cmd
.venv\Scripts\activate.bat
```

macOS/Linux:
```bash
source .venv/bin/activate
```

Install packages:
```bash
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and set a strong SECRET_KEY. Generate one with:
```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

The backend reads environment variables from the process. For a simple local run, export them before starting:
Windows PowerShell:
```powershell
$env:DATABASE_URL="postgresql+psycopg://pms_user:change_this_password@localhost:5432/pms"
$env:SECRET_KEY="paste-your-generated-secret-here"
$env:FRONTEND_ORIGIN="http://localhost:5173"
```
macOS/Linux:
```bash
export DATABASE_URL="postgresql+psycopg://pms_user:change_this_password@localhost:5432/pms"
export SECRET_KEY="paste-your-generated-secret-here"
export FRONTEND_ORIGIN="http://localhost:5173"
```

Run:
```bash
uvicorn app.main:app --reload
```

API docs: http://127.0.0.1:8000/docs

Tables are created automatically at startup for this starter project. For a production system, use Alembic migrations rather than `create_all`.

## 4. Create the first administrator

There is deliberately no public registration screen. Register the first administrator using the API docs:

1. Open http://127.0.0.1:8000/docs
2. Find `POST /api/auth/register`.
3. Use a payload such as:

```json
{
  "full_name": "Clinic Administrator",
  "email": "admin@example.com",
  "password": "ChangeMe123!"
}
```

4. Click Execute.
5. Use `POST /api/auth/login` to sign in. The OAuth2 form field named `username` must contain the email address.
6. The React application can now sign in with that email and password.

After creating the initial admin, disable or remove public registration before deployment. This starter exposes registration for initial setup convenience; it is not a finished user-provisioning policy.

## 5. Set up the frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` if you need a non-default API URL. Then run:

```bash
npm run dev
```

Open http://localhost:5173 and sign in using the administrator account.

## 6. API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Initial account creation |
| POST | `/api/auth/login` | Login and JWT |
| GET | `/api/auth/me` | Current user |
| GET | `/api/patients` | List/search/filter patients |
| POST | `/api/patients` | Create patient |
| GET | `/api/patients/{id}` | Patient details |
| PUT | `/api/patients/{id}` | Update patient |
| DELETE | `/api/patients/{id}` | Delete patient |
| GET | `/api/dashboard/summary` | Dashboard statistics |
| GET | `/api/appointments` | List appointments |
| POST | `/api/appointments` | Create appointment |
| PUT | `/api/appointments/{id}` | Update appointment |
| DELETE | `/api/appointments/{id}` | Delete appointment |
| GET | `/api/reports/patient/{id}.pdf` | Download patient PDF |

All endpoints except registration, login, root and health require `Authorization: Bearer <token>`.

## 7. Notes and production hardening

This is a functional starter/portfolio project, not a certified clinical system. Do not enter real patient data until your deployment has been reviewed and hardened.

Before real-world use:
- Disable public self-registration and create users through a controlled admin workflow.
- Add role-based access control and least-privilege permissions.
- Use HTTPS, secure secret management, short-lived access tokens and refresh/revocation strategy.
- Add audit logging for viewing, changing, exporting and deleting patient records.
- Add database backups, restore testing, encryption at rest and appropriate retention controls.
- Add Alembic migrations, rate limiting, request logging and monitoring.
- Review applicable Indian privacy and healthcare requirements with qualified compliance/security professionals.
- Consider age-appropriate BMI interpretation; adult BMI cutoffs are not suitable for children and adolescents.
- Add pagination and server-side filtering for larger datasets.

## 8. Troubleshooting

**Could not connect to database:** run `docker compose ps`, check the container is healthy, and verify DATABASE_URL.

**Port 5432 already in use:** stop the other PostgreSQL service or change the host port in `docker-compose.yml`.

**CORS error:** ensure `FRONTEND_ORIGIN` exactly matches the browser origin, normally `http://localhost:5173`.

**401 Unauthorized:** log in again; the access token is stored in browser localStorage in this demo.

**bcrypt/passlib errors:** use the pinned bcrypt range in requirements and reinstall packages in the active virtual environment.
