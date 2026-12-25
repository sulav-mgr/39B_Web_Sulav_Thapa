# StudySwap Nepal — Sprint 3 Implementation

## Sprint overview

Sprint 3 extended the authenticated dashboard with an Account Information section. Authentication and backend integration were already available, so this sprint focused on presenting the signed-in user's account details in the existing frontend.

## Features implemented

- Added an Account Information section to the dashboard.
- Displayed the user's full name, email address and account role.
- Displayed the account creation date and time using JavaScript date formatting.
- Added responsive styling for the account information layout.

## Files updated

| File | Change |
|---|---|
| `frontend/assets/js/app.js` | Displays the signed-in user's account details. |
| `frontend/assets/css/styles.css` | Styles the account information grid and its responsive layout. |

No second frontend application was created. Sprint 3 extended the existing files under `frontend/`.

## Testing recorded

- Opened the StudySwap Nepal website.
- Checked registration and login screens.
- Signed in and accessed the dashboard.
- Checked the account information content and presentation.

A browser smoke test was recorded as successful. The original sprint notes did not record a separate automated test count for this work.

## Historical issue and later resolution

The Sprint 3 notes identified that Student accounts could see or access Admin-only navigation controls. This was carried forward and addressed in Sprint 4 through role-aware navigation and view-access checks, with backend authorization remaining the security boundary.

## Version control

Sprint 3 was developed on the `sprint-3` branch and merged into `main`. The recorded final Sprint 3 commit was `2fd0c9e`. The original commit history remains available in GitHub.

**Sprint 3 status: Completed.**
