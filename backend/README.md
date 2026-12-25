# StudySwap Nepal — Backend

The backend provides the StudySwap Nepal REST API using Node.js, Express 5 and PostgreSQL.

## Requirements

- Node.js 20 or later
- npm
- PostgreSQL 14 or later, or Docker Desktop

## Configure the environment

Create or update the private file `.env` inside this `backend/` directory. The application requires:

- `DATABASE_URL` — PostgreSQL connection string.
- `JWT_SECRET` — secret containing at least 32 characters.
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` — required when creating the first administrator. The administrator password must be 12–72 UTF-8 bytes.
- `FRONTEND_ORIGIN` — optional; defaults to `http://localhost:5500`.
- `PORT` — optional; defaults to `5000`.

The repository does not include an `.env.example` file. Keep your local `.env` private; the root `.gitignore` excludes it.

## Install and run

From the repository root:

```powershell
cd backend
npm install
npm run migrate
npm run seed:admin
npm run dev
```

The API listens at `http://localhost:5000`. Check the connection at `http://localhost:5000/api/health`.

To start PostgreSQL using the root Docker Compose file, run this from the repository root:

```powershell
docker compose up -d postgres
```

The supplied Compose service uses database `studyswap_nepal`, username `postgres` and password `postgres`. The `DATABASE_URL` value in `backend/.env` must match the database you are using.

## Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the API with automatic restart. |
| `npm start` | Start the API normally. |
| `npm run migrate` | Apply database migrations. |
| `npm run seed:admin` | Create the first Admin account if the email is unused. |
| `npm test` | Run backend unit tests. |
| `npm run test:integration` | Run integration tests against a separate test database. |
| `npm run check` | Check the main server and app JavaScript syntax. |

Do not run integration tests against a personal or production database. Configure a disposable `TEST_DATABASE_URL` before running them.

## API areas

- `/api/auth` — registration, login, logout and current-user session.
- `/api/subjects` — subject listing and Admin subject management.
- `/api/materials` — resource listing and Student-owned resource CRUD.
- `/api/admin` — Admin moderation operations.
- `/api/files` — access-controlled resource file delivery.
- `/api/health` — API and database health check.

See the root `README.md` and `SPRINT_1_IMPLEMENTATION.md` for the project overview and detailed endpoint documentation.
