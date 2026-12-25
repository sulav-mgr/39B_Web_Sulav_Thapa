# StudySwap Nepal

StudySwap Nepal is a Student Academic Resource Sharing Platform. It allows students to discover, upload, manage and share academic materials, while administrators review submissions and manage subjects.

## Project Overview

- **Frontend:** HTML, CSS and vanilla JavaScript (ES modules)
- **Backend:** Node.js and Express 5
- **Database:** PostgreSQL
- **Authentication:** JWT in httpOnly cookies
- **Roles:** Student and Admin
- **File uploads:** PDF (maximum 10 MB) and JPG/JPEG/PNG images (maximum 5 MB)
- **Version control:** Git and GitHub

The project is developed in sprints. The implementation is kept in one shared frontend and backend rather than creating a separate application folder for every sprint.

## Features by Sprint

### Sprint 1 — Backend Foundation and Core Functionality

- Set up the Express 5 API and PostgreSQL database.
- Implemented registration, login, logout and current-session endpoints.
- Added Student and Admin roles with backend authorization.
- Implemented material and subject management.
- Added secure file upload, file access and material moderation.

### Sprint 2 — Frontend Development and API Integration

- Built the browser-based authentication and dashboard interface.
- Connected the frontend to the backend API.
- Added material browsing, upload and personal upload views.
- Added administrator review and subject management screens.

### Sprint 3 — Dashboard Account Information

- Added full name, email, account role and joined date to the dashboard.
- Added responsive account information styling.

### Sprint 4 — Material Editing, Validation and Role-Based Access

- Added editing for a student's own uploaded materials.
- Added frontend form validation for authentication and material forms.
- Added role-aware navigation and protected view checks.
- Strengthened backend ownership and role checks.
- Added frontend and backend tests.

### Sprint 5 — Profile Pictures, User Management and API Testing

- Added profile pages for students and administrators.
- Made profile pictures mandatory for new Student registrations and student accounts created by Admin; Admin profile pictures remain optional.
- Added secure profile photo uploads (JPG/JPEG/PNG, maximum 5 MB) and database-checked image delivery.
- Added authenticated profile update and student self-service account deletion.
- Added administrator Student-account CRUD: list, create, update and delete student accounts.
- Added a dedicated Postman collection and local environment template covering existing APIs and the Sprint 5 workflows.
- Added custom campus-learning artwork and responsive profile/user-management layouts.
- Expanded wide-screen content sizing and updated the project folder documentation.
- Added database migration `002_profile_pictures`; existing migration history is preserved.

**Note:** The Sprint 5 Postman collection is under `postman/`. The campus-portal sprint board is not part of this GitHub repository and must be updated in the campus portal separately.

## Repository Structure

See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for the complete folder layout and the purpose of each folder.

## Running the Project Locally

### Prerequisites

- Node.js 20 or later and npm
- PostgreSQL 14 or later, or Docker Desktop
- Python (for the simple static frontend server)
- Git

### 1. Configure the backend

Create a private `backend/.env` file. At minimum, configure:

- `DATABASE_URL` — PostgreSQL connection string for the `studyswap_nepal` database.
- `JWT_SECRET` — a random secret containing at least 32 characters.
- `FRONTEND_ORIGIN` — set to `http://localhost:5500` for the local frontend.

For administrator seeding, also configure `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Never commit the `.env` file.

### 2. Start PostgreSQL

Use your existing PostgreSQL service, or run the repository's Docker configuration from the project root:

```powershell
docker compose up -d postgres
```

The included Docker configuration creates the `studyswap_nepal` database on port `5432` with the local development user `postgres` and password `postgres`. Make sure `DATABASE_URL` matches the database service you use.

### 3. Install and start the backend

Open a terminal at the project root and run:

```powershell
cd backend
npm install
npm run migrate
npm run seed:admin
npm run dev
```

The API runs at `http://localhost:5000`. Run `npm run seed:admin` after configuring the administrator environment variables. If the administrator account has already been created, the seed command may report that the account exists.

### 4. Start the frontend

Open a second terminal at the project root:

```powershell
cd frontend
python -m http.server 5500
```

Open `http://localhost:5500` in your browser. The frontend sends API requests to `http://localhost:5000/api`.

### 5. Run tests

Frontend tests (run from `frontend/`):

```powershell
npm test
```

Backend unit tests and syntax checks (run from `backend/`):

```powershell
npm test
npm run check
```

The backend integration suite requires a separate disposable test database configured with `TEST_DATABASE_URL`. Do not point integration tests at your normal development database.

## Git Commit Convention

All new commits should use the class-required format:

```text
type(scope): short description
```

Examples include `feat(auth): add login validation`, `fix(navigation): update role-based menu`, `test(materials): add upload validation tests` and `docs(readme): update setup instructions`. The full notes are in [0.0-Notes/Notes.md](0.0-Notes/Notes.md).

## Sprint Documentation

- [Sprint 1 implementation](SPRINT_1_IMPLEMENTATION.md)
- [Sprint 2 implementation](SPRINT_2_IMPLEMENTATION.md)
- [Sprint 3 implementation](SPRINT_3_IMPLEMENTATION.md)
- [Sprint 4 implementation](SPRINT_4_IMPLEMENTATION.md)
- [Sprint 5 implementation](SPRINT_5_IMPLEMENTATION.md)

## Application Routes

- Authentication/profile: `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/profile`, `/api/auth/account`.
- Profile photos: `/api/profile-images/:filename`.
- Subjects: `/api/subjects`.
- Materials: `/api/materials`, `/api/materials/mine`, `/api/materials/:id`, and file delivery through `/api/files/:filename`.
- Admin materials: `/api/admin/materials` and `/api/admin/materials/:id/status`.
- Admin student accounts: `/api/admin/users` and `/api/admin/users/:id`.

## Important Notes

- The local `.env` file contains credentials and must remain untracked.
- Uploaded files are stored locally in `backend/storage/`; the directory is ignored except for its tracked placeholder.
- The frontend is intentionally kept as the existing vanilla JavaScript application. The class notes include React/Vite commands for reference, but this restructuring does not migrate the app to React.
