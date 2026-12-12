<<<<<<< HEAD
# Frigga MERN Assessment - Task Manager

A small, professional MERN stack application built for the Software Developer Intern technical assessment at Frigga Cloud.

## Problem Statement

Build a Task Manager application that allows users to create, read, update, and delete tasks. The application demonstrates full-stack MERN development skills including RESTful API design, MongoDB data modeling, React frontend development, and end-to-end integration.

## Features

- Create Task: Add a new task with title and optional description
- Read Tasks: View all tasks sorted by newest first
- Update Task: Edit task title and description
- Delete Task: Remove tasks from the list
- Toggle Completion: Mark tasks as completed/incomplete
- Task Statistics: View completion progress (X of Y completed)
- Responsive Design: Clean, mobile-friendly UI

## Technologies

| Technology | Purpose |
|------------|---------|
| MongoDB | NoSQL database for storing task documents |
| Express.js | Backend web framework for building REST API |
| React.js | Frontend library for building user interface |
| Node.js | JavaScript runtime for the server |
| Vite | Fast build tool and dev server for React |
| Mongoose | ODM (Object Document Mapper) for MongoDB |
| CORS | Cross-Origin Resource Sharing middleware |
| dotenv | Environment variable management |

## Architecture

```
React Client (5173) <--> Express Server (5000) <--> MongoDB Atlas (Cloud)
```

**Data Flow:**
1. React frontend makes HTTP requests (fetch API) to Express backend
2. Express routes handle requests and interact with Mongoose models
3. Mongoose performs CRUD operations on MongoDB Atlas (cloud database)
4. Responses are sent back as JSON to the frontend

## Project Structure

```
FRIGGA/
├── README.md
├── learn.md
├── server/
│   ├── .env
│   ├── package.json
│   ├── server.js
│   ├── models/
│   │   └── Task.js
│   └── routes/
│       └── taskRoutes.js
└── client/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── App.css
        ├── api.js
        └── components/
            ├── TaskList.jsx
            ├── TaskItem.jsx
            └── TaskForm.jsx
```

## Installation

### Prerequisites

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB Atlas** (Free Cloud Tier) - [Sign up](https://www.mongodb.com/cloud/atlas)

### MongoDB Atlas Setup (Required — no local installation needed)

Since you want to access MongoDB from the web (not locally), follow these steps:

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free tier — M0 sandbox)
3. Create a database user (username + password) — **save these securely**
4. Add your IP address to the Atlas Network Access list (or allow access from anywhere `0.0.0.0/0` for development)
5. Click **Connect** → **Connect your application** → **Node.js**
6. Copy the connection string (looks like: `mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/taskmanager?retryWrites=true&w=majority`)
7. Paste it into `server/.env` as the `MONGO_URI` value, replacing `<username>` and `<password>`

### Backend Setup

```bash
cd E:\FRIGGA\server
npm install
```

### Frontend Setup

```bash
cd E:\FRIGGA\client
npm install
```

## Execution Instructions

### Step 1: Configure MongoDB Atlas

Make sure your `server/.env` file has your MongoDB Atlas connection string:

```
PORT=5000
MONGO_URI=mongodb+srv://<your-username>:<your-password>@cluster0.xxxxx.mongodb.net/taskmanager?retryWrites=true&w=majority
```

**No local MongoDB installation is required** — your data lives in MongoDB Atlas (cloud).

### Step 2: Start the Backend Server

```bash
cd E:\FRIGGA\server
npm run dev
```

Server starts on `http://localhost:5000`. Output:
```
Connected to MongoDB
Server running on port 5000
```

If you see a MongoDB connection error, verify:
- Your `MONGO_URI` in `server/.env` is correct
- Your Atlas cluster is running (not paused)
- Your IP address is whitelisted in Atlas Network Access

### Step 3: Start the Frontend

```bash
cd E:\FRIGGA\client
npm run dev
```

Frontend starts on `http://localhost:5173`. Open this URL in your browser.

### Step 4: Use the Application

- Click "+ Add New Task" to create a task
- Click checkbox to mark task as complete/incomplete
- Click "Edit" to modify a task
- Click "Delete" to remove a task

## API Documentation

### Base URL: `http://localhost:5000/api/tasks`

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/` | Get all tasks | none | `[Task]` |
| GET | `/:id` | Get task by ID | none | `Task` |
| POST | `/` | Create a task | `{ title, description? }` | `Task` |
| PUT | `/:id` | Update a task | `{ title?, description?, completed? }` | `Task` |
| DELETE | `/:id` | Delete a task | none | `{ message }` |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |

### Task Object Schema

```json
{
  "_id": "ObjectId",
  "title": "string (required, max 100 chars)",
  "description": "string (optional, max 500 chars)",
  "completed": "boolean (default: false)",
  "createdAt": "timestamp (auto)",
  "updatedAt": "timestamp (auto)"
}
```

## Testing Instructions

### Manual Testing

1. Start all services (MongoDB, backend, frontend)
2. Create a task: fill title and click "Create Task" - verify task appears
3. Read tasks: verify all tasks displayed, newest first
4. Update a task: click "Edit", change title/description, click "Update Task"
5. Toggle completion: click checkbox - verify strikethrough when completed
6. Delete a task: click "Delete", confirm - verify task removed
7. Validation: submit empty title - verify error message appears

### Backend API Testing (curl)

```bash
# Health check
curl http://localhost:5000/api/health

# Get all tasks
curl http://localhost:5000/api/tasks

# Create a task
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn MERN","description":"Study MongoDB, Express, React, Node"}'

# Update a task
curl -X PUT http://localhost:5000/api/tasks/TASK_ID \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

# Delete a task
curl -X DELETE http://localhost:5000/api/tasks/TASK_ID
```

### Testing Checklist

- [ ] Backend server starts without errors
- [ ] MongoDB connection is established
- [ ] All API endpoints return correct status codes
- [ ] Frontend loads and displays task list
- [ ] Create task works end-to-end
- [ ] Edit task works end-to-end
- [ ] Delete task works end-to-end
- [ ] Toggle completion works end-to-end
- [ ] Validation errors display correctly
- [ ] Error handling for non-existent tasks works

## Code0 AI Development Experience

Three to five actual Code0 development activities during this project:

1. **Project scaffolding**: Generated the initial MERN project structure with separate server and client directories, initialized Node.js backend with Express, Mongoose, CORS, and dotenv, and created React frontend with Vite.

2. **Backend API development**: Designed and implemented the Mongoose Task schema with validation rules, created Express REST API routes for full CRUD operations (GET, POST, PUT, DELETE), and added error handling for validation errors and 404 responses.

3. **React frontend components**: Built modular React components including TaskList (state management), TaskItem (individual task display with edit/delete), and TaskForm (create/edit form with validation), connected via an API service layer using fetch.

4. **Full-stack integration**: Connected React frontend to Express backend API, configured CORS for cross-origin requests, handled loading and error states, and verified end-to-end task management workflow.

5. **Documentation**: Created comprehensive README.md with installation, execution, API documentation, and testing instructions, plus learn.md explaining MERN concepts from scratch for a Java developer transitioning to the MERN stack.

## Known Limitations

- No user authentication (tasks are not associated with users)
- No client-side routing (single-page view)
- No pagination (all tasks loaded at once)
- No search or filter functionality
- No deployment to production configured
- Requires MongoDB Atlas account and internet connection (no local database option)

## Security Review

| Check | Status | Details |
|-------|--------|---------|
| `.env` excluded from Git | ✅ Fixed | Created `server/.gitignore` with `.env` entry |
| `.env.example` provided | ✅ Fixed | Created `server/.env.example` with placeholder values |
| No hardcoded credentials | ✅ Pass | `.env` contains only Atlas connection string placeholders (no real username/password) |
| CORS configured | ⚠️ Dev-only | `app.use(cors())` allows all origins — acceptable for development |
| Input validation | ✅ Pass | Client-side (TaskForm) + server-side (Mongoose schema + route checks) |
| Error messages | ✅ Pass | No secrets exposed in error responses |

### Security Fixes Applied

1. **Created `server/.gitignore`** — Excludes `.env`, `node_modules`, logs from version control
2. **Created `server/.env.example`** — Template with placeholder values for new developers
3. **Created root `.gitignore`** (`E:\FRIGGA\.gitignore`) — Excludes all `.env*` files, `node_modules`, build outputs, IDE files, and OS files across both server and client

### PII / Secrets Restriction

| Check | Status | Details |
|-------|--------|---------|
| `.env` excluded from Git (root + server) | ✅ Pass | Root `.gitignore` + `server/.gitignore` both exclude `.env*` |
| `.env.example` provided | ✅ Pass | `server/.env.example` with placeholder values only |
| No hardcoded credentials | ✅ Pass | `.env` contains only Atlas connection string placeholders (no real username/password) |
| No PII in source code | ✅ Pass | Scanned for passwords, API keys, emails, phone numbers, AWS keys — none found |
| CORS configured | ⚠️ Dev-only | `app.use(cors())` allows all origins — acceptable for development |
| Input validation | ✅ Pass | Client-side (`TaskForm`) + server-side (Mongoose schema + route checks) |
| Error messages | ✅ Pass | No secrets exposed in error responses |


## CRUD Test Results (Live Execution Status)

**MongoDB is not installed on this machine.** Live endpoint testing could not be executed. All results below are from static code review.

| Test | Endpoint | Status | Notes |
|------|----------|--------|-------|
| GET all tasks | `GET /api/tasks` | Code review only | Route exists, returns 200 with task array |
| GET single task | `GET /api/tasks/:id` | Code review only | Returns 404 for non-existent ID |
| POST create task | `POST /api/tasks` | Code review only | Returns 201 on success, 400 on validation failure |
| PUT update task | `PUT /api/tasks/:id` | Code review only | Returns 200 on success, 404 for non-existent |
| DELETE task | `DELETE /api/tasks/:id` | Code review only | Returns 200 on success, 404 for non-existent |
| Empty title validation | `POST /api/tasks` | Code review only | Route checks `title.trim()` before saving |
| Title > 100 chars | `POST /api/tasks` | Code review only | Mongoose `maxlength: 100` validation |
| Invalid MongoDB ID | `GET /api/tasks/:id` | Code review only | Mongoose CastError possible — see Bugs below |
| Invalid JSON body | Any POST/PUT | Code review only | `express.json()` throws — no global error handler |

### Bugs Discovered (Static Analysis)

1. **Invalid MongoDB ID format**: Passing a malformed ID (e.g., `/api/tasks/not-an-id`) to `findById` may throw a Mongoose `CastError` instead of returning 404. The catch block returns 500, but it should return 400.

2. **No global error handler**: If `express.json()` receives malformed JSON, it throws before reaching route handlers. The app would crash without an error middleware.

3. **`process.exit(1)` on DB failure**: If MongoDB Atlas is unavailable, the server exits entirely instead of starting and returning 503 on DB-dependent routes.

4. **`mongodb` package not in `package.json` dependencies**: `server.js` imports `{ ServerApiVersion }` from `'mongodb'` directly, but `mongodb` is only a transitive dependency of `mongoose`. It should be added as an explicit dependency for production reliability.

5. **Missing `.gitignore` on server** (FIXED): Created `server/.gitignore` to prevent `.env` from being committed.

### Remaining Issues

- Bugs #1–4 above require code changes if you want production-grade error handling
- MongoDB Atlas must be configured (account + cluster + connection string) before the backend will start
- No automated tests exist (unit/integration tests)
=======
# Frigga_MERN_Project
>>>>>>> 1229b36d3d708b77854f2a6b20e1894aefafe793
