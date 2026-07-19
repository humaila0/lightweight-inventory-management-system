# Inventory Management System

Lightweight full-stack inventory app with Jira MCP, Playwright tests, Allure reports, and Docker.

## Quick start

```powershell
npm run install:all
```

### Run the app (2 terminals)

**Terminal 1 — Backend:**
```powershell
cd backend
npm start
```

**Terminal 2 — Frontend:**
```powershell
cd frontend
npm run dev
```

Open **http://localhost:5173**

**Port 3001 already in use?** Backend is already running — skip Terminal 1, or kill it:
```powershell
netstat -ano | findstr :3001
taskkill /PID <pid> /F
```

### Run tests + Allure report

```powershell
cd tests
npm install
npx playwright install chromium
npm test
npm run test:report
```

Open `tests/allure-report/index.html` for the HTML report (requires **Java JDK 17+**).
Raw results (pass/fail, screenshots) are always saved to `tests/allure-results/`.

Or from root: `npm test` / `npm run test:report`

### Docker

```powershell
docker-compose up --build
```

Open **http://localhost:8080**

## Project structure

```
backend/     Express + SQLite API (port 3001)
frontend/    React + Vite + Tailwind (dev port 5173)
tests/       Playwright POM + Allure
docs/        Test plan (TEST_PLAN.md)
scripts/     Jira setup script
```

## Jira + MCP (Phase 1)

1. Create Jira project, API token, run `npm run setup:jira`
2. Connect Atlassian MCP in Cursor via `.cursor/mcp.json`:
   `https://mcp.atlassian.com/v1/mcp/authv2`

## Phases completed

| Phase | Deliverable |
|-------|-------------|
| 1 | Jira project + MCP |
| 2 | Inventory app (products, stock, suppliers, dashboard) |
| 3 | `docs/TEST_PLAN.md` |
| 4 | Playwright automation (`tests/`) |
| 5 | Allure reports (`tests/allure-report/`) |
| 6 | Docker Compose (`docker-compose up`) |
