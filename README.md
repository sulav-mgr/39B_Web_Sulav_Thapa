# StudySwap Nepal

**StudySwap Nepal** is a student academic resource sharing platform. It allows students to discover, upload, manage and share academic materials, while administrators review submissions and manage subjects.

## Project overview

| Area | Technology |
|---|---|
| Frontend | HTML, CSS and vanilla JavaScript (ES modules) |
| Backend | Node.js and Express 5 |
| Database | PostgreSQL |
| Authentication | JWT in httpOnly cookies |
| File uploads | Multer with server-side file validation |
| Testing | Node.js built-in test runner |

The frontend is a browser-based application and does not require React, Vite or a frontend build step.

## Features implemented

### Sprint 1 — Backend foundation
- Student registration, login, logout and authenticated session retrieval.
- Admin account seeding and server-side role authorization.
- PostgreSQL tables and migrations for users, subjects and materials.
- Material upload, retrieval, update and delete operations with ownership checks.
- Admin moderation, subject management and access-controlled file delivery.
- File validation for PDF (up to 10 MB) and JPG/JPEG/PNG images (up to 5 MB).

### Sprint 2 — Frontend development
- Browser-based authentication and session restoration.
- Student dashboard and account navigation.
- Browse approved resources with keyword, subject, semester and material-type filters.
- Upload resources and view personal upload statuses.
- Admin review and subject-management screens.

### Sprint 3 — Dashboard account information
- Added full name, email, role and account creation date to the dashboard.
- Added responsive account information styling.

### Sprint 4 — Validation, CRUD and RBAC
- Added student material editing, with optional file replacement.
- Returned edited material to Pending status for Admin review.
- Added frontend authentication and material form validation.
- Added Student/Admin navigation visibility and view-access checks.
- Retained backend authorization and ownership checks as the security boundary.

## Repository structure

The backend and frontend are top-level sibling folders, following the class reference layout. The full folder tree is documented in [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md).

- [Backend guide](backend/README.md)
- [Frontend guide](frontend/README.md)
- [Sprint 1 implementation details](SPRINT_1_IMPLEMENTATION.md)
- [Sprint 3 implementation notes](SPRINT_3_IMPLEMENTATION.md)
- [Sprint 4 implementation notes](SPRINT_4_IMPLEMENTATION.md)

## Run the project locally

### Requirements

- Node.js 20 or later and npm.
- PostgreSQL 14 or later, or Docker Desktop.
- Python 3 (for the simple local frontend server), or VS Code Live Server.

### 1. Start PostgreSQL

From the repository root:

```powershell
docker compose up -d postgres
```

The supplied Docker Compose service creates database `studyswap_nepal` with local username `postgres` and password `postgres`. When using a separately installed PostgreSQL server, use its actual credentials in `backend/.env`.

### 2. Configure the backend

Create or update `backend/.env` locally. At minimum, configure:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/studyswap_nepal
JWT_SECRET=replace_with_a_random_secret_at_least_32_characters
ADMIN_NAME=StudySwap Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_unique_password_of_12_to_72_bytes
FRONTEND_ORIGIN=http://localhost:5500
```

These are configuration examples, not real credentials. Replace the administrator name, email and password. Do not commit the `.env` file. This repository intentionally does not create or track an `.env.example` file.

Generate a JWT secret in PowerShell using:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Install and start the backend

Open a terminal at the repository root:

```powershell
cd backend
npm install
npm run migrate
npm run seed:admin
npm run dev
```

The API runs at `http://localhost:5000`. The health endpoint is `http://localhost:5000/api/health`.

### 4. Start the frontend

Open a second terminal at the repository root:

```powershell
cd frontend
python -m http.server 5500
```

Open [http://localhost:5500](http://localhost:5500) in your browser. Keep the backend and frontend terminals running while using the website.

## Run tests

Backend unit tests and syntax checks:

```powershell
cd backend
npm test
npm run check
```

Backend integration tests require a dedicated disposable database configured through `TEST_DATABASE_URL`. Do not use your normal development database.

Frontend tests:

```powershell
cd frontend
npm test
```

## Commit message convention

New commits follow the class-required format:

```text
type(scope): short description
```

Use `feat`, `fix`, `test`, `docs`, `style`, `refactor`, `perf`, `build`, `ci`, `chore` or `revert` as appropriate. Keep the description short and meaningful. Existing commit history has not been rewritten.

## Important notes

- The root `.gitignore` excludes local `.env` files, dependency folders, generated test output and uploaded storage files (except the tracked storage placeholder).
- Do not commit database credentials, JWT secrets, administrator passwords or uploaded user files.
- The detailed API route and request information is in [SPRINT_1_IMPLEMENTATION.md](SPRINT_1_IMPLEMENTATION.md).
