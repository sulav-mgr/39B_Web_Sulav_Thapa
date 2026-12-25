# StudySwap Nepal — Project Folder Structure

The repository follows the class reference's root-level organization: a top-level `backend/`, `frontend/`, `postman/`, `0.0-Notes/` and project documentation. The existing application remains HTML, CSS and vanilla JavaScript; it has not been migrated to React.

```text
39B_Web_Sulav_Thapa/
├── 0.0-Notes/
│   └── Notes.md
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── materials.controller.js
│   │   │   ├── profile.controller.js
│   │   │   ├── subjects.controller.js
│   │   │   └── admin.controller.js
│   │   ├── db/
│   │   │   ├── migrations/
│   │   │   │   ├── 001_initial_schema.sql
│   │   │   │   └── 002_profile_pictures.sql
│   │   │   └── migrate.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js
│   │   │   ├── error.middleware.js
│   │   │   ├── profile-upload.middleware.js
│   │   │   └── upload.middleware.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── profile-images.routes.js
│   │   │   ├── materials.routes.js
│   │   │   ├── subjects.routes.js
│   │   │   ├── admin.routes.js
│   │   │   └── files.routes.js
│   │   └── utils/
│   ├── storage/
│   ├── tests/
│   │   ├── integration/
│   │   └── unit/
│   ├── .gitignore
│   ├── package.json
│   ├── README.md
│   └── server.js
├── frontend/
│   ├── assets/
│   │   ├── css/
│   │   │   └── styles.css
│   │   ├── images/
│   │   │   └── campus-learning.svg
│   │   └── js/
│   │       ├── app.js
│   │       ├── services/
│   │       │   └── api.mjs
│   │       └── utils/
│   │           ├── access-control.mjs
│   │           └── validation.mjs
│   ├── tests/
│   ├── index.html
│   ├── package.json
│   └── README.md
├── postman/
│   ├── StudySwap_Nepal_Sprint5.postman_collection.json
│   ├── StudySwap_Nepal_Sprint5.postman_environment.json
│   └── README.md
├── docker-compose.yml
├── .gitignore
├── PROJECT_STRUCTURE.md
├── README.md
└── SPRINT_1…SPRINT_5_IMPLEMENTATION.md
```

## Folder Responsibilities

| Folder or file | Responsibility |
|---|---|
| `0.0-Notes/` | Class notes, command references and Conventional Commit rules. |
| `backend/src/config/` | PostgreSQL connection and application constants. |
| `backend/src/controllers/` | Request handling for authentication, profiles, student-account management, materials, subjects and moderation. |
| `backend/src/db/migrations/` | Ordered, versioned PostgreSQL schema changes. |
| `backend/src/middleware/` | Authentication/role checks, material uploads, profile-picture uploads and error handling. |
| `backend/src/routes/` | API endpoint definitions, including the dedicated profile-image route. |
| `backend/src/utils/` | Shared validation, file storage, file signature and query helpers. |
| `backend/tests/` | Backend unit and integration tests. Integration tests require a disposable `TEST_DATABASE_URL`. |
| `backend/storage/` | Uploaded materials and profile pictures. Files are delivered only through checked API routes. |
| `frontend/assets/css/` | Responsive application styles and existing visual language. |
| `frontend/assets/images/` | Original SVG artwork used by frontend pages. |
| `frontend/assets/js/` | Browser application, API service, validation and view access rules. |
| `frontend/tests/` | Frontend validation and role-access tests. |
| `postman/` | Importable API collection, local environment template and run instructions. |
| Root `SPRINT_*_IMPLEMENTATION.md` files | Sprint-specific implementation history and verification notes. |

## Architecture Notes

- The frontend remains a static HTML application using native JavaScript ES modules; it does not need a Vite or React build step.
- The backend remains Express 5 with PostgreSQL.
- Uploaded files are stored in `backend/storage/`; never expose this directory as an unrestricted static directory.
- Do not commit `backend/.env`, real credentials, real user profile photos, or test uploads.
- Database updates must be added as a new numbered SQL migration. Do not edit an already-applied migration to change a live database.
- The class reference's React/Vite commands in `0.0-Notes/Notes.md` are general class notes, not instructions to migrate this project to React.
