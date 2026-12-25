# StudySwap Nepal – Sprint 4

## 1. Sprint Overview

Sprint 4 continues the existing StudySwap Nepal application. It builds on the Sprint 1 Express/PostgreSQL backend and the frontend developed in Sprint 2 and extended in Sprint 3. The work extends the existing frontend in `frontend`; it does not create a second frontend application.

## 2. Requirements and Implementation

### 2.1 Frontend Pages

The current browser application keeps its existing single-page structure. The views include:

- Sign in and Create account.
- Student dashboard with Account Information.
- Explore materials with keyword, subject, semester and material-type filters.
- My uploads.
- Share a resource and Edit material forms.
- Admin Review materials and Manage subjects pages.

The pages use the existing backend API. The interface remains responsive and does not require a frontend framework or build process.

### 2.2 Login and Registration Validation

The browser checks the authentication form before submitting it:

- Full name: 2–100 characters for registration.
- Email: valid email format, up to 254 characters; whitespace is trimmed and the address is normalized to lowercase.
- Password: at least 8 characters during registration, non-empty during login, and no more than 72 UTF-8 bytes for either operation.

These rules match the backend validation. The backend remains authoritative and still validates every request.

### 2.3 Material CRUD

Student material records support all four CRUD operations:

| Operation | Frontend workflow | Existing API endpoint |
|---|---|---|
| Create | Share a resource | `POST /materials` |
| Retrieve | Explore approved materials, open a material, or view My uploads | `GET /materials`, `GET /materials/:id`, `GET /materials/mine` |
| Update | Edit a personal upload and save the changes | `PUT /materials/:id` |
| Delete | Delete a personal upload | `DELETE /materials/:id` |

An edit form loads the selected material from the API and pre-fills its current information. Existing PDF and image attachments are kept when their file inputs are left empty. A newly selected attachment replaces the corresponding current file. The backend returns an edited material to Pending status so the administrator can review it again.

### 2.4 Role-Based Access Control (RBAC)

The frontend shows the navigation available to the signed-in role and checks access again before rendering a role-specific page.

| Role | Allowed application areas |
|---|---|
| Student | Dashboard, Explore materials, My uploads, Share a resource and Edit material |
| Admin | Dashboard, Explore materials, Review materials and Manage subjects |

Student accounts cannot open Review materials or Manage subjects. Admin accounts cannot open Student-only upload pages. The backend already enforces these permissions through authentication and role middleware. Material update and delete queries also restrict the operation to the owning Student. The browser checks improve the user interface; they are not the security boundary.

### 2.5 Folder Structure and Naming

The frontend keeps responsibilities separated:

- `assets/js/app.js` — application views and event handling.
- `assets/js/services/api.mjs` — API requests and session credentials.
- `assets/js/utils/access-control.mjs` — role-to-view permissions.
- `assets/js/utils/validation.mjs` — authentication and material form validation.
- `tests/` — frontend unit tests.
- `assets/css/styles.css` — shared responsive styling.

The backend remains organized into routes, controllers, middleware, database migrations, utilities and tests under `backend/`. The backend and frontend are now top-level sibling folders, matching the class reference layout.

## 3. Validation Rules

Material form validation checks:

- Title is required and up to 180 characters.
- Description is up to 5,000 characters.
- A valid subject is selected.
- Semester is a positive whole number within the database SMALLINT range (1–32,767).
- Material type is required and up to 80 characters.
- A new material must include at least one PDF or image.
- PDF files are limited to 10 MB; JPG/JPEG/PNG images are limited to 5 MB.

The backend continues to validate submitted values, inspect uploaded file signatures, enforce upload limits, and check the signed-in user's role and ownership.

## 4. Important Files Updated or Added

| File | Purpose |
|---|---|
| `.gitignore` | Excludes local environment files, dependencies and generated test output. |
| `frontend/index.html` | Loads the frontend as an ES module and separates Student navigation. |
| `frontend/assets/js/app.js` | Integrates authentication validation, role-aware navigation and material edit/update flow. |
| `frontend/assets/js/services/api.mjs` | Centralizes API requests and session-cookie handling. |
| `frontend/assets/js/utils/access-control.mjs` | Defines which role can open each frontend view. |
| `frontend/assets/js/utils/validation.mjs` | Defines reusable form validation. |
| `frontend/assets/css/styles.css` | Styles edit-form attachments, action buttons and disabled states. |
| `frontend/tests/` | Tests access control and form validation. |
| `frontend/package.json` | Defines the frontend test command and ES module project type. |
| `backend/package.json` | Uses a direct file glob for the integration-test command. |
| `backend/tests/integration/sprint1.integration.test.js` | Adds Admin and non-owner Student CRUD permission assertions. |

## 5. Testing

Run the frontend tests from `frontend/`:

```powershell
npm test
```

Run backend unit tests and syntax checks from `backend`:

```powershell
npm test
npm run check
```

Run the backend integration suite with a configured test database:

```powershell
npm run test:integration
```

The integration suite is intentionally skipped when `TEST_DATABASE_URL` is not configured because it creates and deletes temporary test users, subjects and materials. It must use a dedicated test database, not a production or personal database.

### Verification recorded for this Sprint 4 branch

- Frontend tests: **16 passed**.
- Backend unit tests: **14 passed**.
- Backend JavaScript syntax check: **passed**.
- HTML parsing and frontend module-path checks: **passed**.
- Backend integration suite: discovered successfully, then **skipped** because a dedicated `TEST_DATABASE_URL` was not available in this environment.

## 6. Run the Website

Start the backend from `backend` using `npm run dev`. Start the static frontend server from `frontend` using `python -m http.server 5500`, then open `http://localhost:5500`.

## 7. Current Repository Layout

The sprint folders have been removed from the repository root. The existing backend implementation now lives in `backend/`, and the browser frontend lives in `frontend/`. See `PROJECT_STRUCTURE.md` for the complete tree.

## 8. Scope Boundary

Sprint 4 is limited to frontend page completion, authentication and material-form validation, material CRUD, role-based access control and clearer project structure. It does not add unrelated modules or implement features reserved for later sprints.
