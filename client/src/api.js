/**
 * API Service Layer
 * Handles all HTTP requests to the Express backend.
 * 
 * The base URL points to the backend server running on port 5000.
 * In development, React (Vite) runs on port 5173 and Express on port 5000.
 */
const API_BASE_URL = 'http://localhost:5000/api/tasks';

/**
 * Fetch all tasks from the backend.
 * GET /api/tasks
 * @returns {Promise<Array>} Array of task objects
 */
export const fetchTasks = async () => {
  const response = await fetch(API_BASE_URL);
  if (!response.ok) {
    throw new Error('Failed to fetch tasks');
  }
  return response.json();
};

/**
 * Fetch a single task by ID.
 * GET /api/tasks/:id
 * @param {string} id - MongoDB task ID
 * @returns {Promise<Object>} Task object
 */
export const fetchTaskById = async (id) => {
  const response = await fetch(`${API_BASE_URL}/${id}`);
  if (!response.ok) {
    if (response.status === 404) throw new Error('Task not found');
    throw new Error('Failed to fetch task');
  }
  return response.json();
};

/**
 * Create a new task.
 * POST /api/tasks
 * @param {Object} taskData - { title, description, completed }
 * @returns {Promise<Object>} Created task object
 */
export const createTask = async (taskData) => {
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskData),
  });
  if (!response.ok) {
    throw new Error('Failed to create task');
  }
  return response.json();
};

/**
 * Update an existing task.
 * PUT /api/tasks/:id
 * @param {string} id - MongoDB task ID
 * @param {Object} taskData - Fields to update
 * @returns {Promise<Object>} Updated task object
 */
export const updateTask = async (id, taskData) => {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskData),
  });
  if (!response.ok) {
    if (response.status === 404) throw new Error('Task not found');
    throw new Error('Failed to update task');
  }
  return response.json();
};

/**
 * Delete a task by ID.
 * DELETE /api/tasks/:id
 * @param {string} id - MongoDB task ID
 * @returns {Promise<Object>} Success message
 */
export const deleteTask = async (id) => {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    if (response.status === 404) throw new Error('Task not found');
    throw new Error('Failed to delete task');
  }
  return response.json();
};

/**
 * Toggle task completion status.
 * PUT /api/tasks/:id with { completed: boolean }
 * @param {string} id - MongoDB task ID
 * @param {boolean} completed - New completion status
 * @returns {Promise<Object>} Updated task object
 */
export const toggleTaskCompletion = async (id, completed) => {
  return updateTask(id, { completed });
};