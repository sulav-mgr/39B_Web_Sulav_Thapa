# Notes for the Class

## 1. How to Write Git Commits

A commit message explains what changes you made to your project. Use the following commit types:

1. **feat:** When you add a new feature.
   ```bash
   feat(login): added user login functionality
   ```

2. **fix:** When you fix a bug or an issue.
   ```bash
   fix(login): fixed login button not responding
   ```

3. **test:** When you add or update test cases.
   ```bash
   test(login): added login validation test cases
   ```

4. **docs:** When you add or update project documentation.
   ```bash
   docs(readme): updated project instructions
   ```

5. **style:** When you make formatting changes that do not affect functionality.
   ```bash
   style(login): fixed indentation and spacing
   ```

6. **refactor:** When you improve or reorganize existing code without changing its functionality.
   ```bash
   refactor(auth): separated authentication logic into middleware
   ```

7. **perf:** When you improve performance or efficiency.
   ```bash
   perf(api): reduced unnecessary database queries
   ```

8. **build:** When you change dependencies, build tools or project configuration.
   ```bash
   build(deps): added mongoose dependency
   ```

9. **ci:** When you change automated testing or deployment workflows.
   ```bash
   ci(github): added GitHub Actions workflow
   ```

10. **chore:** For general maintenance that does not directly add a feature or fix a bug.
    ```bash
    chore(project): updated gitignore file
    ```

11. **revert:** When you undo a previous commit.
    ```bash
    revert(login): reverted login validation changes
    ```

### Commit Message Format

```text
type(scope): short description
```

- **type:** category of change.
- **scope:** the part of the project affected (optional).
- **description:** a short explanation of what changed.

Keep commit messages short, clear and meaningful. Use lowercase descriptions where practical.

## 2. PowerShell Execution Policy

If PowerShell prevents scripts from running, use:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Or bypass the policy only for the current PowerShell session:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
```

## 3. Generate a JWT Secret

Run this command:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into your private `.env` file:

```env
JWT_SECRET=your_generated_secret
```

Do not commit the `.env` file or share the generated secret.

## 4. Create a React Project Using Vite

General class reference commands:

**Step 1 — Create a React project**
```bash
npm create vite@latest frontend -- --template react
```

**Step 2 — Enter the project folder**
```bash
cd frontend
```

**Step 3 — Install dependencies**
```bash
npm install
```

## 5. Install Tailwind CSS

Install Tailwind CSS and its Vite plugin:

```bash
npm install tailwindcss @tailwindcss/vite
```

## 6. Install React Router

React Router is used for navigation between pages in a React application:

```bash
npm install react-router-dom
```

> These React/Vite commands are general class notes. StudySwap Nepal's existing frontend is currently built with static HTML, CSS and native JavaScript modules; this repository restructuring does not migrate it to React.
