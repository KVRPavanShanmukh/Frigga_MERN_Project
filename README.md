# Frigga Task Manager — Full-Stack MERN Assessment

A production-hardened **Task & Workflow Manager** built with the **MERN** stack (**MongoDB, Express.js, React 19, Node.js**) for the **Software Developer Intern technical assessment at Frigga Cloud**.

---

## 1. Project Name & Problem Statement

**Frigga Task Manager** solves a common day-to-day engineering workflow gap: lightweight task tracking with clear status transitions (`todo`, `in-progress`, `completed`), priority triage (`low`, `medium`, `high`), due-date visibility, and strict full-stack data integrity.

Rather than relying on unvalidated CRUD stubs, this implementation enforces layered backend separation of concerns, strict schema & request-body validation, centralized JSON error handling, responsive React state synchronization, and automated API integration tests.

---

## 2. Features & Functionality

- **Full Task CRUD**: Create, list, inspect, edit, toggle completion, change workflow status, and delete tasks persisted in MongoDB.
- **Rich Task Metadata**: Supports `title` (required, 1–100 chars), `description` (0–500 chars), `status` (`todo`, `in-progress`, `completed`), `priority` (`low`, `medium`, `high`), and optional `dueDate` with overdue indicators.
- **Automatic Status/Completion Sync**: Toggling the completion checkbox or changing `status` keeps `completed` (boolean) and `status` (enum) synchronized across both API and database layers.
- **Client & Server Filtering/Sorting**: Live search by title/description, filtering by status and priority, and sorting by newest, oldest, priority, or due date.
- **Hardened Validation & Error Handling**:
  - Strict `ObjectId` format validation returning `400 Bad Request` instead of unhandled `CastError` 500s.
  - Centralized Express `errorHandler` and `404` handler returning uniform JSON `{ success: false, message, errors }`.
  - Inline field validation with character counters on the React form and toast/banner feedback on API errors.
- **Resilient Health Monitoring**: `GET /api/health` reports both Express uptime and live Mongoose connection state (`200 OK` when connected, `503 Service Unavailable` when disconnected), surfaced in the UI header badge.
- **Responsive UX**: Loading skeleton cards, confirmation-guarded inline deletion, empty states for first-time vs. filtered views, and mobile-friendly CSS Grid/Flexbox layout.

---

## 3. Technologies Used

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Database** | MongoDB + Mongoose `^9.13.4` | Document storage, schema validation, indexing, and pre-validate hooks |
| **Backend** | Node.js + Express `^5.3.0` | Layered REST API, routing, CORS, JSON payload limits, centralized error middleware |
| **Frontend** | React `^19.3.1` + Vite `^8.4.0` | Component-based SPA, hooks state orchestration, Vite dev proxy & production bundling |
| **Linting & Testing** | `oxlint` + Node `node --test` | Zero-bloat static analysis and automated HTTP/Mongoose integration testing |
| **Tooling** | `dotenv`, `cors`, `nodemon` | Environment config, cross-origin access control, hot-reload dev server |

---

## 4. Application Architecture

### Request–Response Data Flow

```mermaid
flowchart LR
    UI["React Client (Vite :5173)"] -->|"fetch() /api/*"| Proxy["Vite Proxy or VITE_API_URL"]
    Proxy -->|"HTTP JSON"| Express["Express App (server.js :5000)"]
    Express -->|"CORS + express.json(100kb)"| Router["taskRoutes.js"]
    Router -->|"Route Dispatch"| Controller["taskController.js"]
    Controller -->|"Strict Payload + ObjectId Check"| Model["Mongoose Task Model"]
    Model -->|"ODM Query / Validation"| DB[("MongoDB")]
    Controller -->|"Errors via next(err)"| ErrMW["errorHandler.js ({ success: false, message, errors })"]
```

### Folder Structure

```text
FRIGGA/
├── README.md
├── learn.md
├── .gitignore
├── server/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── server.js                  # App factory, CORS, /api/health, graceful shutdown
│   ├── config/
│   │   └── db.js                  # MongoDB connection, Atlas ServerApi support, status helper
│   ├── models/
│   │   └── Task.js                # Mongoose schema, enums, indexes, status/completed sync
│   ├── controllers/
│   │   └── taskController.js      # ObjectId checks, payload sanitization, CRUD handlers
│   ├── routes/
│   │   └── taskRoutes.js          # REST endpoints mapped to taskController
│   ├── middleware/
│   │   └── errorHandler.js        # AppError class, 404 handler, centralized JSON error middleware
│   └── tests/
│       └── taskApi.test.js        # Automated Node test runner API & schema test suite
└── client/
    ├── .env.example
    ├── .gitignore
    ├── .oxlintrc.json
    ├── index.html
    ├── package.json
    ├── vite.config.js             # /api -> http://localhost:5000 dev proxy
    └── src/
        ├── main.jsx
        ├── index.css              # Design tokens & base reset
        ├── App.jsx                # Root orchestration, health pill, filters, stats, toasts
        ├── App.css                # Responsive layout, badges, skeletons, cards
        ├── api.js                 # Fetch wrapper, ApiError class, endpoint helpers
        └── components/
            ├── TaskForm.jsx       # Create/edit form with inline validation & char counters
            ├── TaskItem.jsx       # Task card, inline status select, edit toggle, delete confirm
            └── TaskList.jsx       # Loading skeletons, empty states, task list rendering
```

---

## 5. Setup & Installation Instructions

### Prerequisites

- **Node.js** v18+ (tested on Node v23.4.0) and **npm**
- **MongoDB**: either a local MongoDB Community server (`mongodb://127.0.0.1:27017`) or a free **MongoDB Atlas** cluster

### 1. Clone & Configure Environment Variables

#### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and adjust values if needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/frigga_task_manager
CLIENT_URL=http://localhost:5173
```

> If using MongoDB Atlas, replace `MONGO_URI` with your `mongodb+srv://...` connection string. Never commit `.env` files to Git.

#### Frontend (`client/.env` — optional)
The Vite dev server already proxies `/api` to `http://localhost:5000`. To point the client at a custom API host, copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Install Dependencies

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

---

## 6. Instructions to Run & Test the Application

### Start Backend API (`http://localhost:5000`)

```bash
cd server
npm run dev
```

Expected output when MongoDB is reachable:
```text
Connected to MongoDB
Server running on http://localhost:5000
```

### Start Frontend Dev Server (`http://localhost:5173`)

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

### Run Automated Backend Tests

```bash
cd server
npm test
```

- Runs `node --test tests/*.test.js`.
- Tests Mongoose `Task` schema constraints, `connectDB` failure handling, `/api/health`, malformed JSON (`400`), unknown routes (`404`), invalid `ObjectId` checks (`400`), filtering/search, `POST`, `GET`, `PUT`, `PATCH`, and `DELETE` flows.
- Automatically connects to `MONGO_TEST_URI` / `mongodb://127.0.0.1:27017/frigga_task_manager_test` when MongoDB is running locally, and falls back to a Mongoose-validated in-memory task repository double if no local `mongod` daemon is installed.

### Run Frontend Lint & Production Build

```bash
cd client
npm run lint
npm run build
```

### REST API Reference

| Method | Endpoint | Description | Success Status |
|--------|----------|-------------|----------------|
| `GET` | `/api/health` | Server uptime & MongoDB connection state | `200` / `503` |
| `GET` | `/api/tasks` | List tasks (`?status=&priority=&completed=&search=&sort=`) | `200` |
| `GET` | `/api/tasks/:id` | Fetch single task by 24-char ObjectId | `200` |
| `POST` | `/api/tasks` | Create a new task | `201` |
| `PUT` | `/api/tasks/:id` | Update task fields | `200` |
| `PATCH` | `/api/tasks/:id` | Partial update (e.g., toggle `completed` or `status`) | `200` |
| `DELETE` | `/api/tasks/:id` | Delete a task | `200` |

All error responses follow `{ "success": false, "message": "...", "errors": [...] }`.

---

## 7. Screenshots / Demonstration

> Add live screenshots or a short screen-recording link before final submission:

- **Dashboard & Task List View:** `<!-- TODO: Add screenshot of task list, stats bar, and filter toolbar -->`
- **Create / Edit Task Form with Validation:** `<!-- TODO: Add screenshot of inline TaskForm validation -->`
- **API Health & Automated Test Output:** `<!-- TODO: Add screenshot or terminal capture of npm test & npm run build -->`

---

## 8. AI Development Experience (`Code0` VS Code Extension)

Development was assisted using **CodeZero (`Code0`, VS Code Marketplace ID: `frigga.code0`)** by **Frigga Cloud Labs** inside Visual Studio Code.

- **Local-First Code Graph Context:** `Code0` indexes the workspace repositories locally into a unified code graph without sending source files off-machine, allowing the connected coding agent to inspect cross-directory contracts between `server/` (Express routes, Mongoose schema) and `client/` (`api.js`, React components) simultaneously.
- **Bring-Your-Own-Agent Workflow:** Using `Code0`'s workspace integration with a local coding agent CLI and visual Git diff view, I used `Code0` to accelerate refactoring and spot mismatched interfaces, while keeping architectural boundaries under manual control.
- **What Was Independently Verified & Enforced:**
  - Every generated route, schema constraint, and React component was inspected line-by-line, linted with `oxlint`, compiled via `vite build`, and exercised against HTTP assertions in `node --test`.
  - Architectural decisions—such as separating `config/db.js`, `controllers/taskController.js`, and `middleware/errorHandler.js`, rejecting malformed `ObjectId` parameters with `400` before querying Mongoose, and keeping `status`/`completed` synchronized—were manually enforced rather than accepted blindly.

---

## 9. Specific Tasks Where `Code0` Was Used

### Task 1: Backend MVC Refactoring & Layered Separation
- **Task & Context:** The initial `server/` directory placed database startup inside `server.js` and database queries directly inside `routes/taskRoutes.js` with no centralized error middleware.
- **How `Code0` Helped:** Leveraging `Code0`'s local repository graph across `server/`, the connected agent mapped all route handlers and schema usages to propose a clean split into `config/db.js`, `controllers/taskController.js`, `routes/taskRoutes.js`, and `middleware/errorHandler.js`.
- **Independent Verification & Manual Fixes:** Manually enforced exporting `createApp()` separately from `startServer()` (guarded by `require.main === module`) so automated tests can mount the Express app without triggering `process.exit(1)` on import, and ensured `serverApi` strict mode is applied only to `mongodb+srv://` Atlas URIs so local `mongodb://127.0.0.1:27017` connections also work cleanly.
- **Final Outcome:** Clean, testable MVC structure with graceful startup failure handling and a live `/api/health` readiness endpoint.

### Task 2: Input Validation, `ObjectId` Guards & Centralized Error Responses
- **Task & Context:** Malformed `:id` params threw unhandled Mongoose `CastError` 500s, malformed JSON bodies lacked an error middleware, and `Task` lacked workflow enums (`status`, `priority`) and `dueDate` validation.
- **How `Code0` Helped:** Used `Code0` to audit every endpoint in `taskRoutes.js` against `models/Task.js` and draft `parseTaskPayload`, `assertValidObjectId`, and `errorHandler.js`.
- **Independent Verification & Manual Fixes:** Tested edge cases manually and added strict 24-hex-character `ObjectId` regex validation (since `mongoose.Types.ObjectId.isValid` alone accepts arbitrary 12-byte strings), ReDoS-safe regex escaping on `?search=`, and a Mongoose `pre('validate')` hook keeping `status` and `completed` consistent.
- **Final Outcome:** Every invalid input, malformed JSON body, bad `ObjectId`, or unknown route returns deterministic JSON `{ success: false, message, errors }` with the proper `400`/`404`/`413` status code.

### Task 3: Fixing Broken Frontend Component Wiring & `TaskItem` Runtime Crash
- **Task & Context:** `client/src/App.jsx` was a 179-byte stub, `TaskItem.jsx` rendered `<TaskForm>` without importing it (causing a runtime `ReferenceError` on clicking **Edit**), and Vite's default `index.css` clashed with `App.css`.
- **How `Code0` Helped:** Using `Code0`'s cross-file context between `client/src/api.js`, `App.jsx`, and `src/components/`, the agent traced prop contracts across all three components and highlighted the missing import and CSS conflict.
- **Independent Verification & Manual Fixes:** Replaced `useEffect` form-state syncing with React `key` resets (`key={task._id}`) to eliminate `react(set-state-in-effect)` lint warnings, added inline two-step delete confirmation instead of blocking `window.confirm()`, and removed unused Vite template assets.
- **Final Outcome:** Cohesive React 19 UI with zero `oxlint` warnings/errors and a clean `vite build` output.

### Task 4: Full-Stack API Contract Alignment & Vite Proxy Setup
- **Task & Context:** `client/src/api.js` hardcoded `http://localhost:5000/api/tasks`, ignored `VITE_API_URL`, discarded backend validation error arrays, and had no `PATCH` or query filtering support.
- **How `Code0` Helped:** `Code0` compared backend response envelopes with `api.js` fetch wrappers and suggested a centralized `request()` helper and `ApiError` class.
- **Independent Verification & Manual Fixes:** Configured `vite.config.js` to proxy `/api` to `http://localhost:5000` when `VITE_API_URL` is unset, added `client/.env.example`, and verified field-level backend `errors` propagate cleanly into `TaskForm` inline messages and `App` toast banners.
- **Final Outcome:** Seamless frontend–backend integration supporting both direct CORS requests and Vite dev proxying.

### Task 5: Automated Integration Test Suite & Technical Documentation
- **Task & Context:** `server/package.json` had a failing placeholder `test` script, and `README.md` needed to match the refactored architecture and Frigga Cloud assessment rubric.
- **How `Code0` Helped:** Assisted in scaffolding `server/tests/taskApi.test.js` using Node's built-in `node:test` runner and inspecting diffs via `Code0`'s visual Git panel before committing.
- **Independent Verification & Manual Fixes:** Executed `npm test` in `server/` and `npm run lint` + `npm run build` in `client/`, verifying that every test assertion and build check passed cleanly without skipped checks.
- **Final Outcome:** Reproducible test and build verification plus aligned `README.md` and `learn.md` documentation.

---

## 10. Known Limitations & Future Improvements

- **No User Authentication / Multi-Tenancy:** Tasks are shared in a single workspace; adding JWT or session-based authentication would isolate tasks per user.
- **No Pagination:** `GET /api/tasks` returns all matching tasks at once; cursor or page-based pagination (`?page=&limit=`) should be added for large datasets.
- **No Automated Frontend Component/E2E Tests:** Backend endpoints and schema rules are covered by `node --test`, while frontend UI flows currently rely on `oxlint`, `vite build`, and manual testing (future addition: Vitest + React Testing Library / Playwright).
- **Local MongoDB Dependency for Live Persistence:** Running the full persistent app requires either a local `mongod` instance or a configured MongoDB Atlas URI in `server/.env`.
- **Single-Instance Deployment:** No Docker Compose or CI/CD pipeline is included yet; adding `Dockerfile` + `docker-compose.yml` (client + server + mongo) would enable one-command containerized startup.
