# StudySwap Nepal — Project Structure

The repository follows the class reference layout: the backend and frontend are separate top-level folders, with project documentation and shared development configuration at the root. The existing StudySwap Nepal implementation remains vanilla JavaScript on the frontend and Express/PostgreSQL on the backend.

```text
39B_Web_Sulav_Thapa/
├── backend/
│   ├── README.md
│   ├── package.json
│   ├── storage/
│   │   └── .gitkeep
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   │   ├── constants.js
│   │   │   └── database.js
│   │   ├── controllers/
│   │   │   ├── admin.controller.js
│   │   │   ├── auth.controller.js
│   │   │   ├── materials.controller.js
│   │   │   └── subjects.controller.js
│   │   ├── db/
│   │   │   ├── migrate.js
│   │   │   ├── seed-admin.js
│   │   │   └── migrations/
│   │   │       └── 001_initial_schema.sql
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js
│   │   │   ├── error.middleware.js
│   │   │   └── upload.middleware.js
│   │   ├── routes/
│   │   │   ├── admin.routes.js
│   │   │   ├── auth.routes.js
│   │   │   ├── files.routes.js
│   │   │   ├── materials.routes.js
│   │   │   └── subjects.routes.js
│   │   └── utils/
│   │       ├── async-handler.js
│   │       ├── file-signature.js
│   │       ├── file-storage.js
│   │       ├── http-error.js
│   │       ├── material-query.js
│   │       └── validation.js
│   └── tests/
│       ├── integration/
│       │   └── sprint1.integration.test.js
│       └── unit/
│           ├── file-signature.test.js
│           ├── material-query.test.js
│           ├── project-rules.test.js
│           └── validation.test.js
├── frontend/
│   ├── README.md
│   ├── index.html
│   ├── package.json
│   ├── assets/
│   │   ├── css/
│   │   │   └── styles.css
│   │   └── js/
│   │       ├── app.js
│   │       ├── services/
│   │       │   └── api.mjs
│   │       └── utils/
│   │           ├── access-control.mjs
│   │           └── validation.mjs
│   └── tests/
│       ├── access-control.test.mjs
│       └── validation.test.mjs
├── docker-compose.yml
├── .gitignore
├── README.md
├── PROJECT_STRUCTURE.md
├── SPRINT_1_IMPLEMENTATION.md
├── SPRINT_3_IMPLEMENTATION.md
└── SPRINT_4_IMPLEMENTATION.md
```

## Folder responsibilities

| Folder/file | Responsibility |
|---|---|
| `backend/src/config/` | Database connection and shared application constants. |
| `backend/src/controllers/` | Handles API request logic for authentication, materials, subjects and administration. |
| `backend/src/db/` | Runs database migrations and creates the initial Admin account. |
| `backend/src/middleware/` | Authentication, upload processing and centralized error handling. |
| `backend/src/routes/` | Maps API endpoints to controller functions. |
| `backend/src/utils/` | Reusable validation, file handling, query and error helpers. |
| `backend/tests/` | Backend unit and integration tests. |
| `frontend/assets/js/` | Browser application logic, API requests and reusable validation/access checks. |
| `frontend/assets/css/` | Responsive application styling. |
| `frontend/tests/` | Frontend validation and role-access tests. |
| `backend/storage/` | Local uploaded files; only the empty placeholder is committed. |
| Root documentation | Project overview, folder structure and sprint implementation records. |

## Structure rules

- Keep backend source code inside `backend/` and browser application files inside `frontend/`.
- Do not create top-level `Sprint 1`, `Sprint 2`, `Sprint 3` or `Sprint 4` folders. Sprint progress belongs in documentation, not in duplicate application directories.
- Put project-wide instructions in the root `README.md`.
- Keep detailed backend and frontend instructions in their respective folder README files.
- Keep local environment files and uploaded user data out of Git.
