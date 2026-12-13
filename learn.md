# Learning MERN - From Java Full Stack to MERN

This document explains the MERN stack from scratch, tailored for a Java Full Stack developer learning JavaScript/TypeScript web development.

---

## 1. What is MERN?

**MERN** is an acronym for a JavaScript-based full-stack technology stack:

| Letter | Technology | Role | Java Equivalent |
|--------|-----------|------|----------------|
| **M** | MongoDB | NoSQL database | MySQL/PostgreSQL/Oracle |
| **E** | Express.js | Backend web framework | Spring Boot |
| **R** | React.js | Frontend UI library | Thymeleaf/JSP/Angular |
| **N** | Node.js | JavaScript runtime | JVM |

### Key Difference from Java

In Java, you write strongly-typed, compiled code. In MERN, everything is JavaScript:
- **Same language everywhere**: JavaScript runs on both frontend (browser) and backend (Node.js)
- **Dynamic typing**: Types are determined at runtime (unlike Java's compile-time checking)
- **JSON everywhere**: Data flows as JSON between all layers

---

## 2. MongoDB - The Database

### What is MongoDB?

MongoDB is a **NoSQL document database**. Instead of tables with rows (like MySQL), it stores data as **documents** in **collections**.

```
Java (SQL):        Table  →  Row  →  Column
MongoDB (NoSQL):   Collection → Document → Field
```

### Example Task Document

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Learn MERN",
  "description": "Study MongoDB, Express, React, Node",
  "status": "in-progress",
  "completed": false,
  "priority": "high",
  "dueDate": "2026-12-31T00:00:00.000Z",
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T10:00:00.000Z"
}
```

### Why MongoDB?

- **Schema-flexible**: Documents in the same collection can have different fields
- **JSON-like**: Documents look like JavaScript objects (natural for Node.js/React)
- **Scalable**: Easy to scale horizontally (sharding)
- **Fast for reads**: Optimized for read-heavy workloads

### Local MongoDB & MongoDB Atlas (Cloud Database)

This project supports both **local MongoDB** (`mongodb://127.0.0.1:27017/frigga_task_manager`) and **MongoDB Atlas** (cloud-hosted). `server/config/db.js` automatically detects `mongodb+srv://` URIs and applies MongoDB Atlas `ServerApiVersion.v1` options when needed.

**Connection String Formats:**

```text
# Local MongoDB (default in server/.env.example)
mongodb://127.0.0.1:27017/frigga_task_manager

# MongoDB Atlas (cloud)
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/frigga_task_manager?retryWrites=true&w=majority
```

| Part | Meaning |
|------|---------|
| `mongodb://` / `mongodb+srv://` | Standard TCP connection vs. Atlas SRV DNS record |
| `<username>:<password>` | Database user credentials (Atlas) |
| `127.0.0.1:27017` / `cluster0...` | Local host/port or Atlas cluster hostname |
| `frigga_task_manager` | Database name |
| `retryWrites=true&w=majority` | Write concern options |

**Java analogy:** Like switching `spring.datasource.url` in `application.properties` between a local database and a remote RDS/Aurora cluster.


### Mongoose - ODM for MongoDB

**Mongoose** is like Hibernate/JPA for MongoDB. It provides:
- Schema definition (defines what fields a document should have)
- Data validation (required, minlength, maxlength, etc.)
- Middleware (pre/post save hooks)
- Query building (find, findById, findByIdAndUpdate, etc.)

---

## 3. Express.js - The Backend Framework

### What is Express?

Express is a minimal, flexible Node.js web application framework. Like **Spring Boot** for Java, it handles:
- Routing (mapping URLs to handler functions)
- Middleware (processing requests/responses)
- Request/response handling

### Express vs Spring Boot Comparison

| Concept | Spring Boot | Express.js |
|---------|-------------|------------|
| Entry point | `main()` with `@SpringBootApplication` | `server.js` with `express()` |
| Controller | `@RestController` + `@RequestMapping` | `router.get()`, `router.post()`, etc. |
| Request body | `@RequestBody` | `req.body` (with `express.json()` middleware) |
| Response | `ResponseEntity<T>` | `res.json()` or `res.send()` |
| Dependency injection | `@Autowired`, `@Service` | Manual (require/import modules) |
| Port config | `application.properties` | `.env` + `process.env.PORT` |

### Our Express Routes (`routes/taskRoutes.js` + `controllers/taskController.js`)

```javascript
GET    /api/health       →  Server & MongoDB readiness check
GET    /api/tasks        →  Get all tasks (supports ?status, ?priority, ?completed, ?search, ?sort)
GET    /api/tasks/:id    →  Get single task (validates 24-char ObjectId)
POST   /api/tasks        →  Create new task
PUT    /api/tasks/:id    →  Update task
PATCH  /api/tasks/:id    →  Partially update task (e.g., toggle completion or status)
DELETE /api/tasks/:id    →  Delete task
```

### CORS - Cross-Origin Resource Sharing

Since React runs on port 5173 and Express on port 5000, browsers block cross-origin requests by default (Same-Origin Policy). In `server/server.js`, `buildCorsOptions()` restricts allowed browser origins to `CLIENT_URL` (from `server/.env`) plus local Vite dev URLs (`localhost:5173` / `127.0.0.1:5173`), while `client/vite.config.js` also provides a `/api` dev proxy.

```javascript
app.use(cors(buildCorsOptions()));
app.use(express.json({ limit: '100kb' }));
```

---

## 4. React.js - The Frontend Library

### What is React?

React is a JavaScript library for building user interfaces. Like **Angular** or **Vue**, but:
- **Component-based**: UI is broken into reusable components
- **Declarative**: You describe what the UI should look like, React updates the DOM
- **Virtual DOM**: React efficiently updates only changed parts of the page

### Key React Concepts

#### JSX (JavaScript XML)

JSX looks like HTML but is JavaScript:
```jsx
const element = <h1>Hello, World!</h1>;
// Gets compiled to: React.createElement('h1', null, 'Hello, World!')
```

#### Components

Components are JavaScript functions that return JSX:
```jsx
function TaskItem({ task }) {
  return <div>{task.title}</div>;
}
```

#### Props

Props are inputs to components (like method parameters):
```jsx
<TaskItem task={taskData} onDelete={handleDelete} />
```

#### State (useState)

State is data that changes over time and triggers re-renders:
```jsx
const [tasks, setTasks] = useState([]); // Empty array
setTasks(newTasks); // Triggers re-render with new data
```

#### useEffect

Side effects (data fetching, subscriptions) run after render:
```jsx
useEffect(() => {
  loadTasks(); // Fetch tasks when component mounts
}, []); // Empty array = run once on mount
```

---

## 5. Node.js - The Runtime

### What is Node.js?

Node.js is a JavaScript runtime built on Chrome's V8 engine. It allows JavaScript to run outside the browser (on the server).

**Analogy**: JVM runs Java bytecode; Node.js runs JavaScript.

### Node.js Features

- **Event-driven, non-blocking I/O**: Handles many concurrent connections efficiently
- **npm**: Package manager (like Maven/Gradle for Java)
- **CommonJS vs ES Modules**: `require()` vs `import/export`

---

## 6. Vite - Build Tool

### What is Vite?

Vite is a build tool and development server for modern web projects. Like **Webpack** but faster.

- **Dev server**: Hot Module Replacement (HMR) - changes reflect instantly without page reload
- **Build**: Optimizes and bundles code for production
- **Plugin system**: Supports React, TypeScript, etc.

---

## 7. Important Files Explained

### Backend

| File | Purpose |
|------|---------|
| `server.js` | Express app factory (`createApp`), CORS config, `/api/health`, graceful shutdown, and startup entrypoint |
| `config/db.js` | MongoDB connection (`connectDB`, `disconnectDB`) and live connection status (`getDbStatus`) |
| `models/Task.js` | Mongoose schema defining `title`, `description`, `status`, `completed`, `priority`, `dueDate`, indexes, and `status`/`completed` sync hook |
| `controllers/taskController.js` | Strict `ObjectId` checks, payload validation/sanitization, filtering/sorting, and CRUD handlers |
| `routes/taskRoutes.js` | Express router mapping `/api/tasks` endpoints to `taskController` |
| `middleware/errorHandler.js` | `AppError` class, `404` fallback (`notFoundHandler`), and centralized JSON error middleware |
| `tests/taskApi.test.js` | Automated integration & schema validation test suite run via `node --test` |
| `.env` / `.env.example` | Environment variables (`PORT`, `MONGO_URI`, `CLIENT_URL`) — never commit `.env` to git |
| `package.json` | Project metadata, dependencies, and npm scripts (`start`, `dev`, `test`) |

### Frontend

| File | Purpose |
|------|---------|
| `index.html` | HTML entry point with `<div id="root">` mounting point |
| `vite.config.js` | Vite configuration with `/api` proxy to `http://localhost:5000` |
| `src/main.jsx` | React entry point. Renders `<App />` into the DOM |
| `src/App.jsx` | Root container. Orchestrates task state, API health status, stats, search/filter/sort toolbar, and toast notifications |
| `src/App.css` / `src/index.css` | Design tokens and responsive layout styles |
| `src/api.js` | API service layer wrapping `fetch()`, `VITE_API_URL`, response unwrapping, and structured `ApiError` handling |
| `src/components/TaskList.jsx` | Renders loading skeleton cards, retry error states, empty states, and `TaskItem` list |
| `src/components/TaskItem.jsx` | Individual task card with status/priority/due-date badges, inline status change, edit mode, and delete confirmation |
| `src/components/TaskForm.jsx` | Create/edit form with inline validation, character counters, and backend field error display |

---

## 8. Implementation Decisions

### Why No Authentication?

The assessment rules say: "Do not introduce authentication unless it is genuinely required." For a Task Manager demo, authentication adds complexity without demonstrating core MERN skills. All tasks are public/shared.

### Why Function Components + Hooks?

React class components are legacy. Modern React uses function components with hooks (`useState`, `useEffect`). This is the current industry standard.

### Why Separate API Layer (`api.js`)?

Centralizing all `fetch()` calls in one file makes it easy to:
- Change the API base URL in one place
- Add authentication headers later
- Handle errors consistently
- Mock the API for testing

### Why Mongoose Instead of Native MongoDB Driver?

Mongoose provides:
- Schema validation (like JPA/Hibernate entity validation)
- Type casting and defaults
- Middleware hooks
- Easier query API

---

## 9. API Requests and Responses

### GET /api/tasks

**Request:** None  
**Response:** `200 OK`
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Learn MERN",
      "description": "Study the stack",
      "status": "todo",
      "completed": false,
      "priority": "medium",
      "dueDate": null,
      "createdAt": "2026-12-12T10:00:00.000Z",
      "updatedAt": "2026-12-12T10:00:00.000Z"
    }
  ]
}
```

### POST /api/tasks

**Request:**
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "priority": "high",
  "status": "todo"
}
```
**Response:** `201 Created` with `{ "success": true, "data": { ... } }`

### PUT / PATCH /api/tasks/:id

**Request:**
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread, cheese",
  "completed": true
}
```
**Response:** `200 OK` with `{ "success": true, "data": { ... } }` (automatically syncs `status` to `"completed"`)

### DELETE /api/tasks/:id

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": { "_id": "507f1f77bcf86cd799439011", "..." : "..." }
}
```

---

## 10. Database Operations

### Mongoose CRUD Operations

| Operation | Mongoose Method | SQL Equivalent |
|-----------|----------------|----------------|
| Create | `Task.create(data)` or `new Task(data).save()` | `INSERT INTO` |
| Read all | `Task.find()` | `SELECT * FROM` |
| Read one | `Task.findById(id)` | `SELECT * WHERE id =` |
| Update | `Task.findByIdAndUpdate(id, data, {new: true})` | `UPDATE ... SET` |
| Delete | `Task.findByIdAndDelete(id)` | `DELETE FROM WHERE id =` |

### Example: Creating a Task

```javascript
const task = new Task({
  title: 'Learn MERN',
  description: 'Study the stack',
  completed: false
});
await task.save(); // Async - returns a Promise
```

### Example: Finding All Tasks (sorted by newest)

```javascript
const tasks = await Task.find().sort({ createdAt: -1 });
// -1 = descending (newest first), 1 = ascending (oldest first)
```

### Validation

Mongoose schema validation runs automatically:
```javascript
title: {
  type: String,
  required: [true, 'Title is required'],  // Custom error message
  maxlength: [100, 'Title cannot exceed 100 characters'],
}
```

If validation fails, Mongoose throws a `ValidationError` which we catch in the route handler and return `400 Bad Request`.

---

## 11. Testing and Debugging

### Backend Debugging

1. **Check server logs**: `console.log` and `console.error` output appears in terminal
2. **Test with curl**: Use curl to test API endpoints directly
3. **Check MongoDB**: Use MongoDB Compass or mongosh to inspect database contents

### Frontend Debugging

1. **Browser DevTools**: Press F12 → Network tab to see API requests
2. **React DevTools**: Browser extension to inspect component state and props
3. **Console.log**: Add `console.log()` in components to debug state changes

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| `ERR_CONNECTION_REFUSED` | Backend not running | Start `npm run dev` in server folder |
| `MongoDB connection error` | MongoDB not running | Start MongoDB service |
| `CORS error` | Frontend port differs from backend | Ensure `app.use(cors())` in server.js |
| `404 Not Found` | Wrong route or ID | Check URL format: `/api/tasks/:id` |
| `500 Server Error` | Code crash | Check server terminal for error stack |

---

## 12. Interview Questions and Answers

### Q1: What is the MERN stack?

**A**: MERN stands for MongoDB, Express.js, React.js, and Node.js. It's a JavaScript-based full-stack framework where MongoDB is the database, Express is the backend framework, React is the frontend library, and Node.js is the runtime environment.

### Q2: How does data flow in a MERN application?

**A**: React (frontend) makes HTTP requests → Express (backend) receives requests → Express routes call Mongoose models → Mongoose queries MongoDB → Response flows back as JSON to React → React updates UI.

### Q3: What is the difference between SQL and NoSQL (MongoDB)?

**A**: SQL uses tables with fixed schemas and relationships. MongoDB uses collections of JSON-like documents with flexible schemas. SQL is better for structured data with complex relationships; MongoDB is better for flexible, rapidly changing data.

### Q4: What is middleware in Express?

**A**: Middleware functions have access to the request (`req`), response (`res`), and the next middleware function. They can execute code, modify request/response objects, end the request-response cycle, or call the next middleware. Examples: `express.json()` (parses JSON body), `cors()` (enables cross-origin requests).

### Q5: What are React hooks?

**A**: Hooks are functions that let you use state and other React features in function components. `useState` manages component state. `useEffect` handles side effects like data fetching. `useContext` consumes context values.

### Q6: What is CORS and why do we need it?

**A**: CORS (Cross-Origin Resource Sharing) is a browser security feature that restricts web pages from making requests to a different domain than the one that served the page. Since React runs on port 5173 and Express on port 5000, we need CORS to allow the frontend to call the backend API.

### Q7: How does Mongoose differ from the MongoDB native driver?

**A**: Mongoose is an ODM (Object Document Mapper) that adds schema validation, middleware, type casting, and easier query syntax on top of the MongoDB native driver. It's like Hibernate/JPA compared to raw JDBC.

### Q8: What is the purpose of .env files?

**A**: `.env` files store environment-specific configuration like database URLs, API keys, and port numbers. They keep secrets out of source code and allow different configurations for development, testing, and production.

### Q9: How do you handle errors in a MERN app?

**A**: Backend: Try-catch blocks in route handlers, Mongoose validation errors, Express error middleware. Frontend: try-catch around async API calls, error state in components, user-friendly error messages.

### Q10: What is the Virtual DOM in React?

**A**: The Virtual DOM is a lightweight JavaScript representation of the actual DOM. When state changes, React creates a new Virtual DOM, compares it with the previous one (diffing), and only updates the changed parts in the real DOM. This makes UI updates efficient.

---

## 13. CRUD Operations Explained

### What is CRUD?

**CRUD** stands for Create, Read, Update, Delete — the four basic data operations:

| Letter | Operation | Java Equivalent | HTTP Method |
|--------|-----------|-----------------|-------------|
| **C** | Create | `INSERT` / `repository.save()` | `POST` |
| **R** | Read | `SELECT` / `repository.findAll()` | `GET` |
| **U** | Update | `UPDATE` / `repository.save()` | `PUT` / `PATCH` |
| **D** | Delete | `DELETE` / `repository.delete()` | `DELETE` |

### CRUD in Our Task Manager

| Operation | Frontend Action | Backend Route | Mongoose Method |
|-----------|-----------------|---------------|-----------------|
| Create | "+ Add New Task" form | `POST /api/tasks` | `new Task(data).save()` |
| Read | Page loads task list | `GET /api/tasks` | `Task.find()` |
| Update | "Edit" button + form | `PUT /api/tasks/:id` | `Task.findByIdAndUpdate()` |
| Delete | "Delete" button | `DELETE /api/tasks/:id` | `Task.findByIdAndDelete()` |

---

## 14. How Mongoose Schemas Work

### Schema = Blueprint (Like JPA Entity)

In Java, you define an entity class with `@Entity`. In Mongoose, you define a schema describing each document:

```javascript
const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [1, 'Title cannot be empty'],
    maxlength: [100, 'Title cannot exceed 100 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: '',
  },
  status: {
    type: String,
    enum: ['todo', 'in-progress', 'completed'],
    default: 'todo',
  },
  completed: {
    type: Boolean,
    default: false,
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium',
  },
  dueDate: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
  versionKey: false,
});
```

### Model = Repository (Like JPA Repository)

```javascript
module.exports = mongoose.model('Task', taskSchema);
```

This creates a `Task` model for CRUD operations:

| Operation | Mongoose Method | Java Equivalent |
|-----------|----------------|-----------------|
| Save | `await task.save()` | `repository.save()` |
| Find all | `await Task.find()` | `repository.findAll()` |
| Find by ID | `await Task.findById(id)` | `repository.findById()` |
| Update | `Task.findByIdAndUpdate(id, data, {new: true})` | Modify + `repository.save()` |
| Delete | `Task.findByIdAndDelete(id)` | `repository.deleteById()` |

### Validation

Mongoose validates automatically before saving. If validation fails, it throws `ValidationError`, which our routes catch and return as `400 Bad Request`.

---

## 15. How MongoDB Connections Work

### Connection String Formats

```text
# Local MongoDB
mongodb://127.0.0.1:27017/frigga_task_manager

# MongoDB Atlas (Cloud)
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/frigga_task_manager?retryWrites=true&w=majority
```

### Connection Process (`config/db.js` + `server.js`)

`server/config/db.js` validates `MONGO_URI`, sets a 5-second `serverSelectionTimeoutMS` so unreachable hosts fail fast, and attaches `ServerApiVersion.v1` only when connecting via `mongodb+srv://` (Atlas). `server/server.js` calls `connectDB()` inside `startServer()` and gracefully exits on startup failure:

```javascript
async function startServer() {
  try {
    await connectDB(process.env.MONGO_URI);
    app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
  } catch (error) {
    console.error('Startup failed — MongoDB connection error:', error.message);
    process.exit(1);
  }
}
```

**Java analogy**: Like configuring a `DataSource` in Spring Boot with connection pool properties, then waiting for the connection pool before starting.

### Connection States

| State | Meaning |
|-------|---------|
| `0` | Disconnected |
| `1` | Connected |
| `2` | Connecting |
| `3` | Disconnecting |

---

## 16. How Express Routes Process Requests

### Route = Controller (Like Spring @RestController)

Express routes map HTTP methods + URLs to handler functions:

```javascript
router.get('/', async (req, res) => { ... });
router.post('/', async (req, res) => { ... });
router.put('/:id', async (req, res) => { ... });
router.delete('/:id', async (req, res) => { ... });
```

### Request Object (`req`)

| Property | Meaning | Java Equivalent |
|----------|---------|-----------------|
| `req.params` | URL parameters (`:id`) | `@PathVariable` |
| `req.body` | Request body (JSON) | `@RequestBody` |
| `req.query` | Query string parameters | `@RequestParam` |
| `req.headers` | HTTP headers | `HttpServletRequest.getHeader()` |

### Response Object (`res`)

| Method | Meaning | Java Equivalent |
|--------|---------|-----------------|
| `res.json(data)` | Send JSON response | `ResponseEntity.ok().body()` |
| `res.status(code)` | Set HTTP status | `ResponseEntity.status()` |
| `res.send(data)` | Send raw response | `ResponseEntity.body()` |

### Middleware (Like Spring Filters / Interceptors)

Middleware runs before route handlers:

```javascript
app.use(cors());              // Like @CrossOrigin
app.use(express.json());      // Parses JSON body (like Jackson @RequestBody)
```

---

## 17. HTTP Status Codes Explained

| Code | Name | When We Use It | Java Equivalent |
|------|------|----------------|-----------------|
| `200` | OK | Successful GET/PUT/DELETE | `ResponseEntity.ok()` |
| `201` | Created | Successful POST (resource created) | `ResponseEntity.created()` |
| `400` | Bad Request | Validation error (empty title, too long) | `ResponseEntity.badRequest()` |
| `404` | Not Found | Task ID doesn't exist | `ResponseEntity.notFound()` |
| `500` | Internal Server Error | Database error, unexpected crash | `ResponseEntity.internalServerError()` |

### Status Code Flow in Our API

```
Client sends request
    ↓
express.json() parses body (400 if invalid JSON)
    ↓
Route handler runs (async/await)
    ↓
Mongoose validation (400 if invalid data)
    ↓
Database operation
    ↓
Return 200/201 (success) or 404/500 (error)
```

---

## 18. How React Communicates with Express

### The API Service Layer (`api.js`)

All frontend-to-backend communication goes through `api.js`. Each function wraps the browser's `fetch()` API:

```javascript
export const fetchTasks = async () => {
  const response = await fetch('http://localhost:5000/api/tasks');
  if (!response.ok) {
    throw new Error('Failed to fetch tasks');
  }
  return response.json();
};
```

### Data Flow (React → Express → MongoDB → React)

```
1. React calls fetchTasks() → fetch('GET /api/tasks')
    ↓
2. Express receives request → route handler → Task.find()
    ↓
3. Mongoose queries MongoDB → returns documents
    ↓
4. Express sends JSON response → res.json(tasks)
    ↓
5. React receives JSON → setTasks(data) → UI re-renders
```

### Java Analogy

| React/Fetch | Java Equivalent |
|-------------|-----------------|
| `fetch(url)` | `RestTemplate.getForObject()` / `WebClient` |
| `response.json()` | Jackson deserialization (`ObjectMapper`) |
| `await fetch()` | `CompletableFuture` / `.thenApply()` |
| `try/catch` around fetch | `try/catch` around RestTemplate call |
```

---

## 19. How Errors Are Handled

### Backend Error Handling

Controllers validate inputs (`assertValidObjectId`, `parseTaskPayload`) and forward all errors via `next(err)` to the centralized Express error middleware in `server/middleware/errorHandler.js`:

```javascript
// server/middleware/errorHandler.js
res.status(statusCode).json({
  success: false,
  message,
  errors,
});
```

This guarantees uniform JSON error responses for `AppError` (`400`, `403`, `404`), malformed JSON `SyntaxError` (`400`), oversized payloads (`413`), Mongoose `ValidationError` / `CastError` (`400`), and unexpected server errors (`500`).

### Frontend Error Handling

`client/src/api.js` parses backend error JSON into a structured `ApiError(message, status, errors)`. `TaskForm` maps field-level `errors` directly onto form inputs, while `App.jsx` shows a dismissible toast banner for failed mutations or a retry card if initial loading fails.

### Error Propagation Chain

```
Database error
    ↓
Mongoose throws error
    ↓
Route catch block catches it
    ↓
Express sends JSON error response (400/404/500)
    ↓
Frontend fetch() throws (response.ok is false)
    ↓
Component catch block catches it
    ↓
Error displayed to user in UI
```

---

## 20. How to Independently Test APIs

### Prerequisites

1. MongoDB installed and running
2. Backend server running (`npm run dev` in `server/`)
3. Terminal or API testing tool (curl, Postman, Insomnia)

### Automated Test Suite (`node --test`)

Run the backend automated tests:
```bash
cd server
npm test
```

Run frontend linting and production bundle verification:
```bash
cd client
npm run lint
npm run build
```

### Testing Each Endpoint Manually

**1. Health Check**
```bash
curl http://localhost:5000/api/health
```
Expected: `{"success":true,"status":"OK","message":"Server and database are healthy",...}` (`200` when MongoDB is connected, `503` when disconnected)

**2. Get All Tasks**
```bash
curl http://localhost:5000/api/tasks
```
Expected: `{"success":true,"count":...,"data":[...]}` (`200`)

**3. Create a Task**
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Learn MERN","description":"Study the stack","priority":"high"}'
```
Expected: `{"success":true,"data":{...}}` (`201`)

**4. Create with Empty Title (Validation Test)**
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":""}'
```
Expected: `{"success":false,"message":"Validation failed","errors":[{"field":"title","message":"Title cannot be empty"}]}` (`400`)

**5. Invalid MongoDB ObjectId Format**
```bash
curl http://localhost:5000/api/tasks/not-an-id
```
Expected: `{"success":false,"message":"Invalid task ID format","errors":[...]}` (`400`)

**6. Update a Task**
```bash
curl -X PATCH http://localhost:5000/api/tasks/TASK_ID \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```
Expected: `{"success":true,"data":{...}}` (`200`)

**7. Delete a Task**
```bash
curl -X DELETE http://localhost:5000/api/tasks/TASK_ID
```
Expected: `{"success":true,"message":"Task deleted successfully","data":{...}}` (`200`)

### Testing Without MongoDB

If MongoDB is unavailable, the backend exits with `process.exit(1)` on startup. You will see `MongoDB connection error` in terminal. Start MongoDB first (see Installation in README.md).

### Common Test Failures

| Symptom | Cause | Fix |
|---------|-------|-----|
| `ECONNREFUSED` | Backend not running | Start `npm run dev` in server/ |
| `MongoDB connection error` | MongoDB not running | Start MongoDB service |
| `404 Task not found` | Invalid or non-existent ID | Verify task ID exists |
| `400 Validation error` | Missing/invalid title | Provide valid title field |
| `500 Server error` | Database or code issue | Check server terminal logs |