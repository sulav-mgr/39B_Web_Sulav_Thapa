# StudySwap Nepal — Sprint 3

## 1. Sprint Overview

Sprint 3 improved the authenticated dashboard by adding an Account Information section. Authentication and backend integration were already available, so this sprint extended the existing frontend instead of creating a separate application.

## 2. Features Implemented

- Displays the signed-in user's full name.
- Displays the account email address.
- Displays the account role (Student or Admin).
- Displays the account creation date and time.
- Formats the joined date in a readable local date-and-time format.
- Adds responsive styling for the account information grid.

## 3. Files Updated

| File | Changes |
|---|---|
| `frontend/assets/js/app.js` | Reads the authenticated user's account details and renders the Account Information section. |
| `frontend/assets/css/styles.css` | Adds the account information grid and responsive styling. |

No separate frontend application was created. Sprint 3 extends the existing browser application in `frontend/`.

## 4. Testing and Verification

The dashboard was opened in the browser after registration and login. The Account Information section was checked for the user's full name, email, role and account creation date.

## 5. Git and Version Control

Sprint 3 was developed on the `sprint-3` branch and merged into `main`. The work was integrated into the existing application rather than maintained as a duplicate frontend.

## 6. Known Issue Recorded

During testing, Student users could still see some Admin navigation options. This role-specific navigation issue was recorded for correction in a later sprint. Backend authorization remains the security boundary for protected actions.

## 7. Sprint 3 Completion Summary

Sprint 3 successfully added account information to the existing dashboard and integrated the change into the main application.

**Sprint 3 Status: Completed**
