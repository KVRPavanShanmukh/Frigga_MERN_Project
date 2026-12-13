const mongoose = require('mongoose');
const Task = require('../models/Task');
const { AppError } = require('../middleware/errorHandler');

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

/**
 * Validates that a route parameter is a 24-character MongoDB ObjectId.
 * @param {string} id
 */
function assertValidObjectId(id) {
  if (!id || typeof id !== 'string' || !OBJECT_ID_REGEX.test(id) || !mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid task ID format', 400, [
      { field: 'id', message: 'Task ID must be a valid 24-character hex ObjectId' },
    ]);
  }
}

/**
 * Escapes special regex characters in search strings to prevent ReDoS or invalid regex errors.
 * @param {string} value
 * @returns {string}
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Strictly validates and normalizes incoming task payloads for create and update operations.
 * @param {unknown} body
 * @param {{ isUpdate?: boolean }} [options]
 * @returns {Record<string, unknown>}
 */
function parseTaskPayload(body, { isUpdate = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Request body must be a JSON object', 400, [
      { field: 'body', message: 'Expected a JSON object' },
    ]);
  }

  const errors = [];
  const sanitized = {};

  if (!isUpdate || body.title !== undefined) {
    if (typeof body.title !== 'string') {
      errors.push({ field: 'title', message: 'Title is required and must be a string' });
    } else {
      const trimmedTitle = body.title.trim();
      if (trimmedTitle.length === 0) {
        errors.push({ field: 'title', message: 'Title cannot be empty' });
      } else if (trimmedTitle.length > 100) {
        errors.push({ field: 'title', message: 'Title cannot exceed 100 characters' });
      } else {
        sanitized.title = trimmedTitle;
      }
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      errors.push({ field: 'description', message: 'Description must be a string' });
    } else {
      const trimmedDesc = body.description.trim();
      if (trimmedDesc.length > 500) {
        errors.push({ field: 'description', message: 'Description cannot exceed 500 characters' });
      } else {
        sanitized.description = trimmedDesc;
      }
    }
  }

  if (body.status !== undefined) {
    if (typeof body.status !== 'string' || !Task.STATUSES.includes(body.status)) {
      errors.push({
        field: 'status',
        message: `Status must be one of: ${Task.STATUSES.join(', ')}`,
      });
    } else {
      sanitized.status = body.status;
    }
  }

  if (body.priority !== undefined) {
    if (typeof body.priority !== 'string' || !Task.PRIORITIES.includes(body.priority)) {
      errors.push({
        field: 'priority',
        message: `Priority must be one of: ${Task.PRIORITIES.join(', ')}`,
      });
    } else {
      sanitized.priority = body.priority;
    }
  }

  if (body.completed !== undefined) {
    if (typeof body.completed !== 'boolean') {
      errors.push({ field: 'completed', message: 'Completed must be a boolean' });
    } else {
      sanitized.completed = body.completed;
    }
  }

  if (body.dueDate !== undefined) {
    if (body.dueDate === null || body.dueDate === '') {
      sanitized.dueDate = null;
    } else if (typeof body.dueDate !== 'string' && !(body.dueDate instanceof Date)) {
      errors.push({ field: 'dueDate', message: 'Due date must be a valid ISO date string or null' });
    } else {
      const parsedDate = new Date(body.dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        errors.push({ field: 'dueDate', message: 'Due date is not a valid date' });
      } else {
        sanitized.dueDate = parsedDate;
      }
    }
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed', 400, errors);
  }

  if (isUpdate && Object.keys(sanitized).length === 0) {
    throw new AppError('At least one valid field must be provided for update', 400, [
      {
        field: 'body',
        message: 'Provide one or more of: title, description, status, priority, completed, dueDate',
      },
    ]);
  }

  // Synchronize `status` and `completed`
  if (sanitized.status !== undefined) {
    sanitized.completed = sanitized.status === 'completed';
  } else if (sanitized.completed !== undefined) {
    sanitized.status = sanitized.completed ? 'completed' : 'todo';
  }

  return sanitized;
}

/**
 * GET /api/tasks
 * List tasks with optional filtering (`status`, `priority`, `completed`, `search`) and sorting.
 */
async function getTasks(req, res, next) {
  try {
    const { status, priority, completed, search, sort = 'newest' } = req.query;
    const filter = {};
    const queryErrors = [];

    if (status && status !== 'all') {
      if (!Task.STATUSES.includes(status)) {
        queryErrors.push({
          field: 'status',
          message: `Status filter must be one of: ${Task.STATUSES.join(', ')}`,
        });
      } else {
        filter.status = status;
      }
    }

    if (priority && priority !== 'all') {
      if (!Task.PRIORITIES.includes(priority)) {
        queryErrors.push({
          field: 'priority',
          message: `Priority filter must be one of: ${Task.PRIORITIES.join(', ')}`,
        });
      } else {
        filter.priority = priority;
      }
    }

    if (completed !== undefined && completed !== '') {
      if (completed !== 'true' && completed !== 'false') {
        queryErrors.push({
          field: 'completed',
          message: 'Completed filter must be "true" or "false"',
        });
      } else {
        filter.completed = completed === 'true';
      }
    }

    if (queryErrors.length > 0) {
      throw new AppError('Invalid query parameters', 400, queryErrors);
    }

    if (typeof search === 'string' && search.trim().length > 0) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ title: pattern }, { description: pattern }];
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      dueDate: { dueDate: 1, createdAt: -1 },
    };

    const tasks = await Task.find(filter).sort(sortMap[sort] || sortMap.newest);

    if (sort === 'priority') {
      const priorityRank = { high: 0, medium: 1, low: 2 };
      tasks.sort((a, b) => {
        const diff = (priorityRank[a.priority] ?? 1) - (priorityRank[b.priority] ?? 1);
        return diff !== 0 ? diff : new Date(b.createdAt) - new Date(a.createdAt);
      });
    }

    res.json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/tasks/:id
 * Retrieve a single task by ID.
 */
async function getTaskById(req, res, next) {
  try {
    assertValidObjectId(req.params.id);
    const task = await Task.findById(req.params.id);

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    res.json({
      success: true,
      data: task,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/tasks
 * Create a new task.
 */
async function createTask(req, res, next) {
  try {
    const payload = parseTaskPayload(req.body, { isUpdate: false });
    const savedTask = await Task.create(payload);

    res.status(201).json({
      success: true,
      data: savedTask,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT / PATCH /api/tasks/:id
 * Update an existing task by ID.
 */
async function updateTask(req, res, next) {
  try {
    assertValidObjectId(req.params.id);
    const updates = parseTaskPayload(req.body, { isUpdate: true });

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    res.json({
      success: true,
      data: task,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/tasks/:id
 * Delete a task by ID.
 */
async function deleteTask(req, res, next) {
  try {
    assertValidObjectId(req.params.id);
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    res.json({
      success: true,
      message: 'Task deleted successfully',
      data: task,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  assertValidObjectId,
  parseTaskPayload,
};
