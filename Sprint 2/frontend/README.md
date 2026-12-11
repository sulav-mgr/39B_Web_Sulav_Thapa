# StudySwap Nepal — Sprint 2 Frontend

Sprint 2 adds a responsive browser frontend and connects it to the Sprint 1 Express/PostgreSQL API.

## Features

### Student experience
- Register and sign in using the Sprint 1 authentication API.
- Session restoration through the httpOnly authentication cookie.
- Dashboard with recent approved resources, subject shortcuts and personal upload count.
- Browse approved resources with keyword, subject, semester and material-type filters.
- Upload PDF and/or image resources with the required subject, semester and material type.
- View personal uploads and their Pending, Approved or Rejected status.
- Delete personal uploads.

### Administrator experience
- Separate navigation for administrator accounts.
- View submissions across all moderation statuses.
- Filter submissions by status and search title/subject.
- Approve or reject Pending materials, with an optional rejection reason.
- Delete materials and manage subjects.

### Interface
- Responsive desktop and mobile layouts.
- Accessible labels, keyboard focus styles, status messages and confirmation prompts.
- No frontend framework or build step is required.

## Project structure

```text
Sprint 2/
└── frontend/
    ├── index.html
    ├── assets/
    │   ├── css/styles.css
    │   └── js/app.js
    └── README.md
```

## Run locally

1. Start PostgreSQL using the Sprint 1 setup.
2. Configure the existing Sprint 1 backend environment file at `Sprint 1/backend/.env`. Do not commit this file.
3. In a terminal, start the API:

   ```powershell
   cd "Sprint 1/backend"
   npm install
   npm run migrate
   npm run dev
   ```

4. In another terminal, start a static server from the frontend folder. With VS Code Live Server, open `Sprint 2/frontend/index.html` and choose **Open with Live Server**. The default Live Server address `http://localhost:5500` matches the backend's default CORS origin.
5. Open the frontend in the browser and register a student account. To use administrator screens, sign in with an administrator account created through the Sprint 1 `npm run seed:admin` command.

The API base URL is currently `http://localhost:5000/api`. If the API is hosted elsewhere, update the `API` constant at the top of `assets/js/app.js` and set `FRONTEND_ORIGIN` in the backend environment file to the exact frontend origin.

## API integration

The frontend uses these existing endpoints:
- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- `GET /subjects`, `POST /subjects`, `DELETE /subjects/:id`
- `GET /materials`, `GET /materials/mine`, `POST /materials`, `DELETE /materials/:id`
- `GET /admin/materials`, `PATCH /admin/materials/:id/status`, `DELETE /admin/materials/:id`

Requests include browser credentials so the backend's httpOnly cookie is sent. File uploads use `multipart/form-data`; the browser creates the multipart boundary automatically.

## Notes

- Only Approved materials are available in the public library, as enforced by the backend.
- New uploads are always Pending. The browser cannot set their moderation status.
- File type, file signature, size, ownership and role checks remain enforced by the backend.
- This frontend does not create a second authentication system or duplicate backend data.
- No environment example files are required or included.
