# StudySwap Nepal — Sprint 5 Postman Tests

## Import

1. Open Postman.
2. Import `StudySwap_Nepal_Sprint5.postman_collection.json`.
3. Import `StudySwap_Nepal_Sprint5.postman_environment.json`.
4. Select **StudySwap Nepal — Sprint 5 Local**.
5. Set `adminPassword` to the password for the existing local administrator account. Do not commit or share a real password.
6. Start PostgreSQL and the backend at `http://localhost:5000`.

The collection uses Postman's cookie jar for the `studyswap_token` httpOnly authentication cookie. Keep the requests on the same local host so Postman can retain the session.

## Upload fields

The collection has file inputs for:
- Student registration profile picture: required JPG/PNG, max 5 MB.
- Admin-created student profile picture: required JPG/PNG, max 5 MB.
- Material PDF: select a PDF up to 10 MB for the included **Open uploaded PDF** check.
- Material image: optional JPG/PNG, max 5 MB.
- Profile picture replacement: optional for an existing profile.

Select local files in the Postman form-data editor before sending. When you are not testing an optional file upload, remove or disable that file row in Postman rather than sending an empty file. For the material workflow, select a PDF in the `file` row; the next request opens its saved PDF URL. The exported collection intentionally contains no local computer paths.

## Recommended run order

Run the folders in numeric order:

1. **Authentication and Student Profile** — health, student registration/login, current profile, profile update and profile image delivery.
2. **Administrator Login and Subject CRUD** — sign in as Admin, create and update a subject.
3. **Student Material CRUD** — sign back in as Student; create, list, retrieve and update a material; open its file.
4. **Administrator Material Review** — sign in as Admin, list pending materials, approve and delete the test material.
5. **Administrator Student Account CRUD** — list students, create a student with a required photo, update and delete that student.
6. **Optional Administrator Profile Update** — confirm an Admin can update their profile without uploading a picture.
7. **Clean up test records (run last)** — delete the test subject and then delete the test Student account.

The cleanup folder performs destructive actions against the test records created by this collection. Do not run it until the other checks have completed.

## Endpoints covered

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout` (available for manual testing)
- `GET /api/auth/me`
- `PATCH /api/auth/profile`
- `DELETE /api/auth/account`
- `GET /api/profile-images/:filename`
- `GET, POST, PUT, DELETE /api/subjects`
- `GET /api/materials`
- `GET /api/materials/mine`
- `GET /api/materials/:id`
- `POST, PUT, DELETE /api/materials/:id`
- `GET /api/files/:filename`
- `GET, PATCH, DELETE /api/admin/materials`
- `GET, POST, PATCH, DELETE /api/admin/users`

The collection contains response assertions for the requests used in the Sprint 5 workflow. To test logout, send `POST {{baseUrl}}/auth/logout` while signed in and then verify `GET {{baseUrl}}/auth/me` returns 401.

## Important safety note

Use a dedicated test email and disposable materials. Do not point destructive Postman tests or the automated integration suite at a production database or data you need to keep.
