# StudySwap Nepal

A Student Academic Resource Sharing Platform.

This repository contains **Sprint 1 — Backend Foundation and Core Functionality** only. The frontend and later sprint work are intentionally outside this implementation.

# Sprint 1 — Backend Foundation and Core Functionality

## Overview

Sprint 1 establishes the backend API and relational database for StudySwap Nepal. Students can register, log in, upload and manage their own academic materials, and see each material's moderation status. Administrators can manage subjects, retrieve materials and review pending uploads. Only approved materials are available to the public.

### Features Implemented

- **Backend project setup:** Node.js with Express 5, environment configuration, PostgreSQL connection pooling, structured routes, middleware, controllers and utilities.
- **Relational database:** `users`, `subjects` and `materials` tables with primary keys, foreign keys, constraints and indexes.
- **Student authentication:** registration, login, logout and current-user endpoint. Passwords are hashed with bcryptjs and public registration always creates a `Student` account.
- **Admin authentication and access control:** administrator accounts are created through the protected environment-based seed command. Server-side role checks protect administrator endpoints.
- **Study material CRUD:** students can create, view, update and delete their own materials. A student cannot modify or delete another student's materials.
- **Upload validation:** PDF documents up to 10 MB and JPG/JPEG/PNG images up to 5 MB. The server checks the declared type, extension, size and file signature. At least one PDF or image is required.
- **Material moderation:** new uploads are `Pending`. Administrators can move pending materials to `Approved` or `Rejected`. Editing a material sends it back to `Pending` for review.
- **Publication and file access rules:** public material lists, detail pages and file downloads expose only `Approved` materials. Owners and administrators can access their non-approved material files when authenticated.
- **Search and filters:** public search checks title and description and supports subject, semester and material-type filters. Results are paginated.
- **Subject management:** administrators can create, view, update and delete subjects. A subject referenced by a material cannot be deleted.
- **Error handling and security:** centralized API errors, request validation, parameterized SQL, secure HTTP headers, CORS configuration, rate-limited authentication routes, httpOnly session cookies and server-side authorization.

### Backend API

Base URL during local development: `http://localhost:5000`.

All successful API responses use `success: true`. Error responses use `success: false` and a descriptive `message`. Validation errors may include an `errors` array.

#### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a student account. The role is assigned by the server. |
| `POST` | `/api/auth/login` | Public | Authenticate a student or administrator. |
| `POST` | `/api/auth/logout` | Public | Clear the authentication cookie. |
| `GET` | `/api/auth/me` | Authenticated | Return the current account. |

Registration body:

```json
{
  "name": "Student Name",
  "email": "student@example.com",
  "password": "AtLeast8Characters"
}
```

#### Subjects

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/subjects` | Public | List subjects and their material counts. |
| `POST` | `/api/subjects` | Admin | Create a subject. |
| `PUT` | `/api/subjects/:id` | Admin | Rename a subject. |
| `DELETE` | `/api/subjects/:id` | Admin | Delete an unused subject. |

Create/update subject body:

```json
{
  "subjectName": "Database Systems"
}
```

#### Study materials

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/materials` | Public | List approved materials only. |
| `GET` | `/api/materials/mine` | Student | List the signed-in student's materials, including Pending and Rejected. |
| `GET` | `/api/materials/:id` | Public / Owner / Admin | View an approved material, or a non-approved material when the requester is its owner or an admin. |
| `POST` | `/api/materials` | Student | Upload a material; initial status is always Pending. |
| `PUT` | `/api/materials/:id` | Owner | Update the student's own material; status returns to Pending. |
| `DELETE` | `/api/materials/:id` | Owner | Delete the student's own material and its stored files. |

`GET /api/materials` supports these query parameters:

| Parameter | Description |
|---|---|
| `q` | Keyword search in title and description. |
| `subjectId` | Filter by subject primary key. |
| `semester` | Filter by semester. |
| `materialType` | Filter by material type. |
| `page` | Page number (defaults to 1). |
| `limit` | Page size (defaults to 20; maximum 50). |

Create/update material requests use `multipart/form-data` with these fields:

| Field | Requirement |
|---|---|
| `title` | Required for creation; up to 180 characters. |
| `description` | Optional; up to 5,000 characters. |
| `subjectId` | Required for creation; must reference an existing subject. |
| `semester` | Required for creation; positive integer. |
| `materialType` | Required for creation; up to 80 characters. |
| `file` | Optional PDF document; maximum 10 MB. |
| `image` | Optional JPG, JPEG or PNG image; maximum 5 MB. |

At least one of `file` or `image` must be present when creating a material. A material can contain both. The database stores file URLs and metadata; file bytes are stored separately in `backend/storage` and served through an access-checked API route.

#### Administrator material management

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/admin/materials` | Admin | Retrieve materials across all statuses. Supports the search/filter query parameters and `status=Pending`, `Approved` or `Rejected`. |
| `PATCH` | `/api/admin/materials/:id/status` | Admin | Approve or reject a Pending material. |
| `DELETE` | `/api/admin/materials/:id` | Admin | Remove an inappropriate material and its stored files. |

Review body:

```json
{
  "status": "Rejected",
  "rejectionReason": "The scan is not readable."
}
```

`status` must be `Approved` or `Rejected`. Only Pending materials can be reviewed. `rejectionReason` is optional and is limited to 1,000 characters.

#### Stored material files

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/files/:filename` | Public / Owner / Admin | Serve an approved file publicly, or a non-approved file to its owner/admin. |

Append `?download=1` to request an attachment download. The endpoint checks the material's status and ownership before returning the file; the storage directory is not exposed as a public static directory.

#### Health check

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Checks that the API can execute a query against PostgreSQL. |

### Important Technical Implementation Notes

#### Technology choice

The proposal left the database choice open between MySQL and Supabase/PostgreSQL. For this Sprint 1 implementation, PostgreSQL was selected because it matches the reference repository's documented backend direction and supports the relational model required by the proposal. The connection is configured through `DATABASE_URL`, so the database server can be changed without changing controller logic. The implementation uses a local PostgreSQL service for development; it does not require a Supabase account.

The backend uses Express 5, `pg` for PostgreSQL access, bcryptjs for password hashing, JSON Web Tokens stored in httpOnly cookies, and Multer for controlled multipart uploads.

#### Database relationships

- One user can upload many materials. Each material has one uploader through `materials.uploader_id`.
- One subject can contain many materials. Each material refers to one subject through `materials.subject_id`.
- Users and subjects are related indirectly through materials.
- A subject cannot be deleted while materials reference it (`ON DELETE RESTRICT`).
- Deleting an uploader account removes that user's materials at database level (`ON DELETE CASCADE`). No account-deletion API is included in Sprint 1.

#### Material status rules

- A new material is inserted with `Pending` by the database and API. The client cannot choose its initial status.
- Public material lists, details and downloads require `Approved` status.
- A student can view the status of their own uploads in `/api/materials/mine`.
- Only an administrator can approve or reject a pending material.
- Editing a material resets its status and review metadata to `Pending`, so edits to previously approved material are moderated again.
- A material must have at least one stored PDF or image reference.

#### Authentication and authorization

Passwords are stored as bcrypt hashes (12 salt rounds), never as plaintext. The server issues a signed JWT in an httpOnly cookie configured with `SameSite=Lax`; `Secure` is enabled in production. The API also accepts a Bearer token for API clients. The database is queried for the account and its current role on authenticated requests, rather than trusting a role supplied by the browser. Public registration cannot create an administrator.

Create the first administrator with `npm run seed:admin` after configuring `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The seed command creates an Admin only when that email is unused; it does not promote or overwrite an existing account.

#### File upload and access

The proposal allows PDF up to 10 MB and JPG/JPEG/PNG images up to 5 MB. Those limits are checked on the server. The API also checks the file extension, declared MIME type and leading file signature. A file URL is not sufficient to access the bytes: each request is checked against the related material's status and uploader. Files are saved locally under `backend/storage` in this Sprint 1 version; a hosted file-storage provider has not been selected in the proposal.

#### Input validation and database safety

Request fields and filter values are validated before database access. SQL values are passed as parameters; user-provided search terms are not concatenated into SQL. Foreign-key and uniqueness errors are returned as client errors rather than exposing database internals.

### Application Routes

```text
/api
├── /health
├── /auth
│   ├── POST /register
│   ├── POST /login
│   ├── POST /logout
│   └── GET  /me
├── /subjects
│   ├── GET    /
│   ├── POST   /
│   ├── PUT    /:id
│   └── DELETE /:id
├── /materials
│   ├── GET    /
│   ├── GET    /mine
│   ├── GET    /:id
│   ├── POST   /
│   ├── PUT    /:id
│   └── DELETE /:id
├── /admin
│   ├── GET    /materials
│   ├── PATCH  /materials/:id/status
│   └── DELETE /materials/:id
└── /files
    └── GET    /:filename
```

### Running the Project Locally

#### Prerequisites

- Node.js 20 or later.
- npm.
- PostgreSQL 14 or later, or Docker Desktop for the provided PostgreSQL container.
- Git.

#### 1. Clone the repository

```bash
git clone https://github.com/sulav-mgr/39B_Web_Sulav_Thapa.git
cd 39B_Web_Sulav_Thapa
```

#### 2. Start PostgreSQL

From the project root, run:

```bash
docker compose up -d postgres
```

The compose file creates a local database named `studyswap_nepal` on port `5432`. To use an existing PostgreSQL database, update `DATABASE_URL` in the backend environment file instead.

#### 3. Configure the backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and update `JWT_SECRET`, `DATABASE_URL` and the administrator values. Generate a long random JWT secret; do not commit `.env`.

PowerShell:

```powershell
Copy-Item .env.example .env
```

#### 4. Create the database tables

```bash
npm run migrate
```

The migration command creates the Users, Subjects and Materials tables, their relationships, constraints and indexes. It records the migration so it is not applied twice.

#### 5. Create an administrator account

Set `ADMIN_NAME`, `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` in `backend/.env`, then run:

```bash
npm run seed:admin
```

Do not use the example password in a real environment.

#### 6. Start the API

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The API runs at `http://localhost:5000`. Check the API and database connection at `http://localhost:5000/api/health`.

### Testing

Run the dependency-free unit tests:

```bash
npm test
```

Run the API integration suite against a separate test database. Set `TEST_DATABASE_URL` in `backend/.env` to a disposable PostgreSQL database named for testing, never the development or production database, then run:

```bash
npm run test:integration
```

The integration suite applies the schema migration and creates/removes temporary student, admin, subject and material records. It exercises registration, login, password hashing, role restrictions, material ownership, PDF/image validation, CRUD, status moderation, public visibility, file access, filtering and subject relationships.

### Project Structure

```text
StudySwap_Nepal/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── README.md
└── backend/
    ├── .env.example
    ├── package.json
    ├── storage/
    ├── src/
    │   ├── app.js
    │   ├── server.js
    │   ├── config/
    │   │   ├── constants.js
    │   │   └── database.js
    │   ├── controllers/
    │   │   ├── admin.controller.js
    │   │   ├── auth.controller.js
    │   │   ├── materials.controller.js
    │   │   └── subjects.controller.js
    │   ├── db/
    │   │   ├── migrate.js
    │   │   ├── seed-admin.js
    │   │   └── migrations/
    │   │       └── 001_initial_schema.sql
    │   ├── middleware/
    │   │   ├── auth.middleware.js
    │   │   ├── error.middleware.js
    │   │   └── upload.middleware.js
    │   ├── routes/
    │   │   ├── admin.routes.js
    │   │   ├── auth.routes.js
    │   │   ├── files.routes.js
    │   │   ├── materials.routes.js
    │   │   └── subjects.routes.js
    │   └── utils/
    │       ├── async-handler.js
    │       ├── file-signature.js
    │       ├── file-storage.js
    │       ├── http-error.js
    │       ├── material-query.js
    │       └── validation.js
    └── tests/
        ├── integration/
        │   └── sprint1.integration.test.js
        └── unit/
            ├── file-signature.test.js
            ├── material-query.test.js
            └── validation.test.js
```

# Important Scope Notes

- This repository contains Sprint 1 only. Frontend pages, frontend integration, dashboards and subsequent sprint features have not been started.
- Admin user listing/account deletion is described in the overall proposal, but it is not part of the explicit Sprint 1 implementation checklist used for this delivery; no user-management endpoint has been added.
- The proposal does not define a fixed semester range or a controlled list of material types. Semester is stored as a positive PostgreSQL `SMALLINT`; material type is validated as a non-empty text value.
- Local file storage is used for Sprint 1. Production object storage and deployment configuration remain undecided.
- The feature branch names follow the proposal examples (`feature/authentication`, `feature/material-crud` and `feature/admin-dashboard`). The reference repository's individual commit pages and sprint commit diffs could not be retrieved in this environment, so the commit subjects in this repository are descriptive Sprint 1 messages rather than a claimed exact reproduction of an unverified commit-message convention.
