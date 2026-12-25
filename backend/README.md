# StudySwap Nepal — Backend

This folder contains the Express 5 API and PostgreSQL database integration.

## Setup

Create a private `.env` file in this directory. Required values include:

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/studyswap_nepal
JWT_SECRET=replace_with_a_random_secret_of_at_least_32_characters
FRONTEND_ORIGIN=http://localhost:5500
PORT=5000
```

For the first administrator account, also set `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

Install dependencies and run migrations:

```powershell
npm install
npm run migrate
npm run seed:admin
```

Start the development API:

```powershell
npm run dev
```

The API runs at `http://localhost:5000`. The health endpoint is `GET /api/health`.

## Profile Pictures and Student Accounts

- Student registration requires a JPG/JPEG/PNG `profilePicture` file in multipart form data (maximum 5 MB).
- Administrator accounts may have no profile picture. Admin profile updates may include a replacement picture but do not require one.
- Profile pictures are saved in `storage/` and served through `GET /api/profile-images/:filename`, which checks that the file is still referenced by a user record.
- Authenticated users can update their own profile with `PATCH /api/auth/profile` using `name`, `email`, and an optional `profilePicture` file. Students without a saved picture must upload one.
- Student users can delete their own account with `DELETE /api/auth/account` and a JSON `password` confirmation. This deletes their uploaded materials as well.
- Admins can manage Student accounts through `GET/POST /api/admin/users` and `PATCH/DELETE /api/admin/users/:id`. Creation requires a profile picture. Admin accounts are not created or modified through these user-management routes.

## Migration history

`npm run migrate` discovers and applies ordered SQL files under `src/db/migrations/`. Migration `001_initial_schema` creates the original tables. Migration `002_profile_pictures` adds `users.profile_picture_url` without dropping existing account data.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the API with nodemon. |
| `npm start` | Start the API with Node.js. |
| `npm run migrate` | Apply database migrations. |
| `npm run seed:admin` | Create the configured administrator account. |
| `npm test` | Run backend unit tests. |
| `npm run test:integration` | Run integration tests against a dedicated test database. |
| `npm run check` | Check the backend entry point and Express app syntax. |

Do not commit `.env`, local uploaded files or database credentials.
