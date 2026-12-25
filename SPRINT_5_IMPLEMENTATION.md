# StudySwap Nepal — Sprint 5 Implementation

## 1. Sprint Overview

Sprint 5 extends the existing StudySwap Nepal application. It keeps the established stack (Express 5, PostgreSQL, static HTML, CSS and vanilla JavaScript ES modules) and adds account-profile management, profile-picture uploads, administrator student-account management, Postman API testing and responsive frontend pages.

This sprint does not create a second application, change the backend framework, or migrate the frontend to React.

## 2. Requirements and Implementation Status

| Sprint 5 requirement | Implementation |
|---|---|
| 1. Add frontend pages | Added My Profile for both roles and Manage Users for Admin. |
| 2. Further CRUD from user and admin sides | Student users can create their account, retrieve/update their profile and delete their own account. Admin can create/list/update/delete Student accounts. Existing material and subject CRUD remains. |
| 3. Profile pictures mandatory for users; optional for Admin | Student registration and Admin-created Student accounts require JPG/JPEG/PNG photo up to 5 MB. Admin photos remain optional. Students with a pre-existing account and no photo are directed to complete their profile. |
| 4. Postman testing | Added an importable collection, local environment template and run-order guide under `postman/`. The updated integration test suite covers the new API behaviours. |
| 5. File uploading | Added profile-picture file uploads for registration, profile editing and Admin-created/updated Student accounts. Existing PDF/image material uploads are preserved. |
| 6. Edited frontend pages without generic design patterns | Extended the current StudySwap design language and added custom original campus artwork rather than introducing a generic template or framework. |
| 7. Responsive width and large screens | Added wider page containers, flexible material-card columns and responsive profile/user-management layouts. |
| 8. Cleaner folder structure | Kept the established root-level `backend/` and `frontend/`; added a clear `postman/` folder and documented the current structure. |
| 9. Add images | Added original `frontend/assets/images/campus-learning.svg`; profile images are shown in account/profile UI. |
| 10. Update campus-portal sprint board | Not completed in the repository: the campus portal is an external authenticated system and no campus-portal connection or credentials were available in this workflow. The user must update the board in the portal. |

## 3. Profile Picture Rules

- Only JPG, JPEG and PNG files are accepted for profile pictures.
- Maximum profile-picture size is 5 MB.
- The upload middleware checks the extension and declared MIME type.
- The controller checks the actual file signature before saving the database reference.
- Files are saved in the existing private `backend/storage/` directory.
- The database stores a URL path in `users.profile_picture_url`.
- Profile pictures are delivered by `GET /api/profile-images/:filename`. The route verifies that a user row still references the requested file; the storage folder is not exposed as a public static directory.
- New Student registrations and new Student accounts created by Admin require a profile picture.
- Admin profile pictures are optional. Existing seeded administrators continue to work with a null profile picture.
- A Student account created before Sprint 5 may have a null picture until the user completes the profile page. The frontend directs such Students to the Profile page before allowing access to other application views.

## 4. Database Migration

New migration:

```text
backend/src/db/migrations/002_profile_pictures.sql
```

It adds `users.profile_picture_url` and an index for role/creation-time ordering. It does not delete or recreate users, subjects, materials or the existing migration history.

The migration runner now discovers sorted `.sql` files in `backend/src/db/migrations/`, checks `schema_migrations`, and applies only missing migrations. The already-applied `001_initial_schema` is not rerun.

After pulling Sprint 5, run this once from `backend/`:

```powershell
npm run migrate
```

Do not drop, truncate or recreate the database.

## 5. Backend API

Base URL: `http://localhost:5000`.

All responses follow the existing `success: true/false` envelope.

### 5.1 Authentication and profile

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a Student using multipart form data: `name`, `email`, `password`, required `profilePicture`. |
| POST | `/api/auth/login` | Public | Sign in a Student or Admin. |
| POST | `/api/auth/logout` | Public | Clear the httpOnly session cookie. |
| GET | `/api/auth/me` | Authenticated | Retrieve the current user, including `profile_picture_url`. |
| PATCH | `/api/auth/profile` | Authenticated | Update own `name`, `email`, and optionally replace `profilePicture` using multipart form data. |
| DELETE | `/api/auth/account` | Student | Delete own Student account after confirming the current password in JSON body `{ "password": "..." }`. Admin self-deletion is blocked. |

### 5.2 Profile images

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/profile-images/:filename` | Public | Deliver a profile image only if it is still referenced by a user row. |

### 5.3 Administrator Student-account CRUD

All routes below require an authenticated Admin account.

| Method | Endpoint | Body / purpose |
|---|---|---|
| GET | `/api/admin/users` | List Student accounts. Optional query parameters: `q`, `page`, `limit`. |
| POST | `/api/admin/users` | Create a Student account with `name`, `email`, `password`, and required `profilePicture` (multipart form data). |
| PATCH | `/api/admin/users/:id` | Update an existing Student's `name`, `email`, and optionally replace `profilePicture` (multipart form data). |
| DELETE | `/api/admin/users/:id` | Delete a Student account and their uploaded materials. |

Admin user-management endpoints intentionally manage Student accounts only. They do not create Admin accounts, change roles or allow an Admin to remove another administrator.

### 5.4 Existing APIs retained

All earlier endpoints remain in place:

- Authentication: `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`.
- Subjects: `GET/POST /api/subjects`, `PUT/DELETE /api/subjects/:id`.
- Materials: `GET /api/materials`, `GET /api/materials/mine`, `GET /api/materials/:id`, `POST /api/materials`, `PUT/DELETE /api/materials/:id`.
- Admin moderation: `GET /api/admin/materials`, `PATCH /api/admin/materials/:id/status`, `DELETE /api/admin/materials/:id`.
- Material files: `GET /api/files/:filename`.
- Health check: `GET /api/health`.

The backend continues to enforce authentication, role and ownership checks. Browser-side access controls are only a usability layer.

## 6. Frontend Pages and Integration

### Shared pages
- Dashboard.
- Browse materials.
- My Profile.

### Student-only pages
- Upload.
- My Materials.
- Profile update and account deletion actions.

### Admin-only pages
- Review Materials.
- Manage Subjects.
- Manage Users.

The profile summary shows a saved profile image or a name-based fallback avatar. The Student registration form requires a profile-picture file. The Profile page supports name/email updates and optional photo replacement where a picture already exists. Admins can update profile details without adding a picture.

The Admin Manage Users page lists Student accounts, creates a Student with a required photo, opens an edit form and deletes selected Student accounts after confirmation.

The current visual style is retained. Sprint 5 adds a bespoke campus illustration, responsive account-management cards/tables, wider desktop content and adaptive material-card columns. Existing browsing, upload, editing, moderation, subject management, validation and navigation have been retained.

## 7. Postman Collection

Files:

```text
postman/
├── StudySwap_Nepal_Sprint5.postman_collection.json
├── StudySwap_Nepal_Sprint5.postman_environment.json
└── README.md
```

Import both JSON files into Postman and select the Sprint 5 local environment. Set `adminPassword` to the local Admin password; no real password is included in the repository. Select local image/PDF files in each file field before sending the request.

The README inside `postman/` documents the recommended run sequence. The final cleanup folder contains destructive cleanup requests and must be run only after other tests complete. Use test-only emails and disposable records.

## 8. Automated Tests and Verification

The existing backend integration test now registers Students with a valid test PNG and includes checks for:
- Required Student profile pictures.
- Authenticated profile retrieval and update.
- Profile image delivery.
- Admin profile update without a picture.
- Admin Student-account create, list, update and delete.
- Student account self-deletion with password confirmation.
- The existing Sprint 1 authentication, material, subject, moderation, file and authorization flows.

Run from `backend/`:

```powershell
npm test
npm run check
npm run test:integration
```

The integration suite writes and deletes records and files. It runs only when `TEST_DATABASE_URL` points to a separate disposable PostgreSQL database. Do not run destructive integration tests against the normal `studyswap_nepal` development database.

Run from `frontend/`:

```powershell
npm test
```

**Verification note:** The repository was updated through GitHub's repository tools. The Sprint 5 test suite and browser workflows still need to be executed in a local environment after pulling and applying migration 002. Do not describe the new Sprint 5 integration tests as passed until they have actually been run.

## 9. Local Run Instructions After Pull

From the repository root:

```powershell
cd backend
npm install
npm run migrate
npm run dev
```

In a second terminal:

```powershell
cd frontend
python -m http.server 5500
```

Open `http://localhost:5500`. Keep the backend and frontend terminals running.

For an existing Student account without a profile image, sign in and complete the Profile page first. The existing Admin account does not need a profile image.

## 10. Known Limitations and Follow-up

- The campus-portal sprint board still needs the Scrum Master to update it directly in the campus portal.
- The Sprint 5 implementation must be smoke-tested in the user's Windows environment after the migration is applied.
- Integration tests require a dedicated test database; they must not run on the normal development database.
- Uploaded profile images are stored locally and are not committed to Git.

## 11. GitHub Integration

- Feature branch: `sprint-5`
- Pull request: [#8 — feat(sprint5): add profile pictures and student account management](https://github.com/sulav-mgr/39B_Web_Sulav_Thapa/pull/8)
- PR target: `main`
- Merge status: Merged
- Merge commit: `6caea19b96ce19a27bbb70ad0cf915d816966503`
- Merge method: normal merge commit
- Verified `main` includes the Sprint 5 migration, implementation record and Postman collection.

The changes are pushed and available from `origin/main`. Runtime execution of the new migration, backend/frontend tests and browser smoke tests remains a local verification step because those commands could not be run in the GitHub repository environment used to author this change.
