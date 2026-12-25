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
