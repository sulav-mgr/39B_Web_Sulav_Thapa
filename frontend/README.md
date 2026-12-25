# StudySwap Nepal — Frontend

This folder contains the StudySwap Nepal browser application. It uses HTML, CSS and native JavaScript ES modules and does not require React, Vite or a frontend build step.

## Structure

- `index.html` — application shell and page containers.
- `assets/css/styles.css` — responsive styling.
- `assets/js/app.js` — application views, state and event handling.
- `assets/js/services/api.mjs` — backend API requests and session-cookie handling.
- `assets/js/utils/` — access-control and form-validation helpers.
- `tests/` — frontend unit tests.

## Run locally

Start the backend API separately from the `backend/` folder. Then start the static frontend server from this folder:

```powershell
python -m http.server 5500
```

Open `http://localhost:5500`. The frontend connects to `http://localhost:5000/api`.

## Tests

Run from this folder:

```powershell
npm test
```
