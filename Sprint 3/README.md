\# StudySwap Nepal – Sprint 3



\## 1. Sprint Overview



Sprint 3 focused on improving the authenticated user dashboard by introducing an \*\*Account Information\*\* section.



The purpose of this sprint was to make important account details easily accessible to users after they log in.



Authentication and backend integration were already implemented during Sprint 2. Therefore, Sprint 3 concentrated on extending the existing dashboard rather than rebuilding the authentication system.



\## 2. Features Implemented



\### 2.1 Account Information Section



A new Account Information section was added to the dashboard.



It displays:



\- \*\*Full Name:\*\* The user's registered full name.

\- \*\*Email Address:\*\* The email address associated with the account.

\- \*\*Account Role:\*\* Displays the user's role, such as Student or Admin.

\- \*\*Joined On:\*\* Displays the account creation date and time.



\### 2.2 Account Creation Date and Time



The dashboard displays when the user registered.



JavaScript's `toLocaleString()` method is used to format the account creation date and time into a readable format.



\### 2.3 Responsive Dashboard Styling



The Account Information section received additional CSS styling.



The styling improves the presentation and organization of account details within the existing dashboard.



\## 3. Files Modified



Sprint 3 extended the existing Sprint 2 frontend.



The following files were modified:



| File | Changes |

|---|---|

| `Sprint 2/frontend/assets/js/app.js` | Added Account Information functionality and displayed user account details. |

| `Sprint 2/frontend/assets/css/styles.css` | Added styling and responsive dashboard account grid rules. |



No separate frontend application was created for Sprint 3.



\## 4. Project Structure



The project is organized into three sprint folders:



```text

39B\_Web\_Sulav\_Thapa/

│

├── Sprint 1/

│   └── backend/

│

├── Sprint 2/

│   └── frontend/

│       ├── index.html

│       ├── README.md

│       └── assets/

│           ├── css/

│           │   └── styles.css

│           └── js/

│               └── app.js

│

└── Sprint 3/

&#x20;   └── README.md

```



\*\*Note:\*\* Sprint 3's implementation is integrated into the existing Sprint 2 frontend files. The Sprint 3 folder contains its documentation and does not duplicate the application.



\## 5. Testing and Verification



The following browser testing was performed:



\- Opened the StudySwap Nepal website.

\- Tested the registration interface.

\- Tested the login interface.

\- Accessed the dashboard after registration/login.

\- Checked the dashboard and Account Information presentation.



A browser smoke test was performed successfully. Further detailed testing should be recorded separately when completed.



\## 6. Git and Version Control



Sprint 3 was developed on the `sprint-3` branch.



The Sprint 3 branch contained 26 commits.



Important implementation commits included:



\- `939c271` – Add account details to student dashboard.

\- `c1c65db` – Style responsive dashboard account information.



Sprint 3 included the Sprint 2 history and was merged into the `main` branch.



The merge was completed using a fast-forward merge.



The updated `main` branch was successfully pushed to GitHub.



Final Sprint 3 commit:



`2fd0c9e` – Format responsive dashboard account grid rules.



\## 7. Known Issues and Future Improvements



The following issue was identified during testing:



\- A normal Student user was able to see or access the Admin-only Review Materials and Manage Subjects controls.



This issue has been recorded for a future sprint.



Future work should include:



\- Restricting Admin-only controls in the frontend based on user roles.

\- Verifying backend authorization separately to prevent unauthorized actions.



This issue was not included in the Sprint 3 implementation.



\## 8. Sprint 3 Completion Summary



Sprint 3 successfully extended the existing StudySwap Nepal dashboard with an Account Information section.



Users can view their full name, email address, account role, and registration date and time.



The changes were integrated into the main branch and pushed to the GitHub repository.



\*\*Sprint 3 Status: Completed\*\*

