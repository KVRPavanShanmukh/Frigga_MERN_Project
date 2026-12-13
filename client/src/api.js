/**
 * API Service Layer
 * Handles all HTTP requests to the Express backend.
 *
 * Uses VITE_API_URL when configured (see client/.env.example) and falls back
 * to the Vite dev proxy path `/api`.
 */

const rawBaseUrl = import.meta.env.VITE_API_URL || '/api';
const API_BASE = rawBaseUrl.replace(/\/+$/, '');
const TASKS_ENDPOINT = `${API_BASE}/tasks`;
const HEALTH_ENDPOINT = `${API_BASE}/health`;

export class ApiError extends Error {
  constructor(message, status = 500, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = Array.isArray(errors) ? errors : [];
  }
}

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the backend server. Ensure the Express server is running.',
      0
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const message =
      payload?.message ||
      (response.status === 404 ? 'Resource not found' : `Request failed (${response.status})`);
    throw new ApiError(message, response.status, payload?.errors || []);
  }

  return payload;
}

/**
 * Check backend & database health.
 * GET /api/health
 */
export const checkHealth = async () => {
  return request(HEALTH_ENDPOINT, { method: 'GET' });
};

/**
 * Fetch tasks with optional filters/sorting.
 * GET /api/tasks
 * @param {{ status?: string, priority?: string, search?: string, sort?: string }} [filters]
 * @returns {Promise<Array>} Array of task objects
 */
export const fetchTasks = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters.priority && filters.priority !== 'all') params.set('priority', filters.priority);
  if (filters.search && filters.search.trim()) params.set('search', filters.search.trim());
  if (filters.sort) params.set('sort', filters.sort);

  const query = params.toString();
  const url = query ? `${TASKS_ENDPOINT}?${query}` : TASKS_ENDPOINT;
  const payload = await request(url, { method: 'GET' });
  return Array.isArray(payload) ? payload : payload?.data ?? [];
};

/**
 * Fetch a single task by ID.
 * GET /api/tasks/:id
 */
export const fetchTaskById = async (id) => {
  const payload = await request(`${TASKS_ENDPOINT}/${id}`, { method: 'GET' });
  return payload?.data ?? payload;
};

/**
 * Create a new task.
 * POST /api/tasks
 */
export const createTask = async (taskData) => {
  const payload = await request(TASKS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify(taskData),
  });
  return payload?.data ?? payload;
};

/**
 * Update an existing task (PUT).
 * PUT /api/tasks/:id
 */
export const updateTask = async (id, taskData) => {
  const payload = await request(`${TASKS_ENDPOINT}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData),
  });
  return payload?.data ?? payload;
};

/**
 * Partially update an existing task (PATCH).
 * PATCH /api/tasks/:id
 */
export const patchTask = async (id, taskData) => {
  const payload = await request(`${TASKS_ENDPOINT}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(taskData),
  });
  return payload?.data ?? payload;
};

/**
 * Delete a task by ID.
 * DELETE /api/tasks/:id
 */
export const deleteTask = async (id) => {
  const payload = await request(`${TASKS_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return payload?.data ?? payload;
};

/**
 * Toggle task completion status.
 * PATCH /api/tasks/:id with { completed }
 */
export const toggleTaskCompletion = async (id, completed) => {
  return patchTask(id, { completed });
};
