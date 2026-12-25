# StudySwap Nepal — Frontend

The frontend is a responsive browser application connected to the existing Sprint 1 Express and PostgreSQL API. Sprint 2 introduced the application screens, Sprint 3 added dashboard account information, and Sprint 4 completed the student material edit workflow, improved form validation and enforced role-specific navigation.

## Features

### Student experience
- Register and sign in using the backend authentication API.
- Restore an existing session through the httpOnly authentication cookie.
- View the dashboard, account information, recent approved resources and subject shortcuts.
- Browse approved resources using keyword, subject, semester and material-type filters.
- Create a material upload with a PDF, an image, or both.
- Retrieve and view personal uploads and their Pending, Approved or Rejected status.
- Edit the details of a personal upload, optionally replace an attachment, and return the edited resource to Pending review.
- Delete personal uploads.

### Administrator experience
- Use separate administrator navigation.
- View submissions across moderation statuses and search/filter them.
- Approve or reject Pending materials, with an optional rejection reason.
- Delete materials and manage subjects.
- Access only administrator pages; student upload pages are hidden and blocked for Admin accounts.

### Validation and security
- Validate full name, email address and password in the browser before sending authentication requests.
- Validate material fields, semester, file extensions, MIME types and file size in the browser.
- Keep backend validation, file-signature checking, authentication, role checks and ownership checks as the final security boundary.
- Send API requests with browser credentials so the backend's httpOnly session cookie is included.

## Project structure

```text
frontend/
    ├── index.html
    ├── package.json
    ├── README.md
    ├── assets/
    │   ├── css/
    │   │   └── styles.css
    │   └── js/
    │       ├── app.js
    │       ├── services/
    │       │   └── api.mjs
    │       └── utils/
    │           ├── access-control.mjs
    │           └── validation.mjs
    └── tests/
        ├── access-control.test.mjs
        └── validation.test.mjs
```

`app.js` controls the application views and interactions. API communication is kept in `services/api.mjs`. Reusable access checks and form validation live in `utils/`. The tests are separate from the browser application code. The frontend uses native browser ES modules and does not require a build step or frontend framework.

## Run locally

1. Start PostgreSQL from the repository root using `docker compose up -d postgres` (or use your configured local PostgreSQL server).
2. Configure the existing backend environment file at `backend/.env`. Keep this local file private and do not commit it.
3. In a terminal, start the backend API:

   ```powershell
   cd "backend"
   npm install
   npm run migrate
   npm run dev
   ```

4. In another terminal, start a static server from the frontend folder:

   ```powershell
   cd "frontend"
   python -m http.server 5500
   ```

   Alternatively, use VS Code Live Server. The default frontend origin `http://localhost:5500` matches the backend's default CORS origin.

5. Open `http://localhost:5500` in the browser and register a Student account. To use the administration pages, sign in with an Admin account created by running `npm run seed:admin` inside `backend/`.

The API base URL is `http://localhost:5000/api` and is configured in `assets/js/services/api.mjs`. If the API is hosted elsewhere, change that value and set `FRONTEND_ORIGIN` in the backend environment file to the exact frontend origin.

## Run frontend tests

From the `frontend/` directory:

```powershell
npm test
```

The tests cover authentication and material form validation, file limits, retaining existing files during an edit, and Student/Admin view permissions.

## API integration

The frontend uses these existing backend endpoints:

- Authentication: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`.
- Subjects: `GET /subjects`, `POST /subjects`, `DELETE /subjects/:id`.
- Materials: `GET /materials`, `GET /materials/mine`, `GET /materials/:id`, `POST /materials`, `PUT /materials/:id`, `DELETE /materials/:id`.
- Administration: `GET /admin/materials`, `PATCH /admin/materials/:id/status`, `DELETE /admin/materials/:id`.

File uploads use `multipart/form-data`; the browser creates the multipart boundary automatically. When editing a material, leaving the file inputs empty keeps the existing attachments. Choosing a replacement updates that attachment. The backend resets edited materials to Pending so an administrator reviews the changes again.

## Notes

- The public library shows only Approved materials, as enforced by the backend.
- Students can create, view, edit and delete only their own uploads.
- Admin accounts can manage review and subject pages but cannot open Student-only upload pages.
- Browser-side validation improves feedback but is not a replacement for backend validation or authorization.
- No environment example file is required for this project.
