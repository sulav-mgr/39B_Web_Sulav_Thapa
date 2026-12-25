# StudySwap Nepal — Project Folder Structure

The repository follows the class reference's root-level organization: a top-level `backend/`, `frontend/`, `0.0-Notes/` and project documentation. The existing StudySwap Nepal implementation is preserved; its frontend uses vanilla JavaScript rather than React.

```text
39B_Web_Sulav_Thapa/
├── 0.0-Notes/
│   └── Notes.md
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── db/
│   │   │   └── migrations/
│   │   ├── middleware/
│   │   ├── routes/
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
│   │   └── js/
│   │       ├── services/
│   │       └── utils/
│   ├── tests/
│   ├── index.html
│   ├── package.json
│   └── README.md
├── docker-compose.yml
├── .gitignore
├── PROJECT_STRUCTURE.md
├── README.md
├── SPRINT_1_IMPLEMENTATION.md
├── SPRINT_2_IMPLEMENTATION.md
├── SPRINT_3_IMPLEMENTATION.md
└── SPRINT_4_IMPLEMENTATION.md
```

## Folder Responsibilities

| Folder or file | Responsibility |
|---|---|
| `0.0-Notes/` | Class notes, command references and the required commit convention. |
| `backend/src/config/` | PostgreSQL connection and application constants. |
| `backend/src/controllers/` | Request handling and application logic for authentication, materials, subjects and administration. |
| `backend/src/db/` | Database migrations and administrator seeding. |
| `backend/src/middleware/` | Authentication, authorization, upload handling and error handling. |
| `backend/src/routes/` | API endpoint definitions. |
| `backend/src/utils/` | Shared validation, file storage, file signature and query helpers. |
| `backend/tests/` | Backend unit and integration tests. |
| `backend/storage/` | Uploaded files saved by the local development backend. |
| `frontend/assets/css/` | Responsive application styles. |
| `frontend/assets/js/` | Browser application code and ES modules. |
| `frontend/assets/js/services/` | Frontend API communication. |
| `frontend/assets/js/utils/` | Shared access-control and validation helpers. |
| `frontend/tests/` | Frontend unit tests. |
| Root `SPRINT_*_IMPLEMENTATION.md` files | Sprint-specific implementation records without duplicating application code. |

## Why the Frontend Does Not Have a React `src/` Directory

The class reference project uses React and Vite, so its frontend has a `src/` directory containing JSX components, pages, routes and hooks. StudySwap Nepal currently uses a static HTML page with CSS and native JavaScript ES modules. Its `assets/` and `tests/` folders keep the same separation of responsibilities without introducing a framework migration outside the requested structure correction.
