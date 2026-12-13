const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

const { connectDB, disconnectDB } = require('../config/db');
const Task = require('../models/Task');
const { createApp } = require('../server');

/**
 * Helper to start an ephemeral HTTP server on port 0 for Express integration tests.
 */
function startEphemeralServer(app) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${address.port}`,
      });
    });
    server.on('error', reject);
  });
}

async function httpJson(url, { method = 'GET', body, rawBody, headers = {} } = {}) {
  const init = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };

  if (rawBody !== undefined) {
    init.body = rawBody;
  } else if (body !== undefined) {
    init.body = JSON.stringify(body);
  }

  const res = await fetch(url, init);
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, headers: res.headers, body: json, rawText: text };
}

/**
 * Installs an in-memory Mongoose-validated Task repository double when no live
 * MongoDB daemon is reachable on the test runner.
 */
function installInMemoryTaskDouble() {
  const records = new Map();

  const origFind = Task.find;
  const origFindById = Task.findById;
  const origCreate = Task.create;
  const origFindByIdAndUpdate = Task.findByIdAndUpdate;
  const origFindByIdAndDelete = Task.findByIdAndDelete;
  const origDeleteMany = Task.deleteMany;

  const matchesFilter = (doc, filter = {}) => {
    if (filter.status && doc.status !== filter.status) return false;
    if (filter.priority && doc.priority !== filter.priority) return false;
    if (filter.completed !== undefined && doc.completed !== filter.completed) return false;
    if (Array.isArray(filter.$or)) {
      const matched = filter.$or.some((clause) => {
        if (clause.title instanceof RegExp) return clause.title.test(doc.title);
        if (clause.description instanceof RegExp) return clause.description.test(doc.description);
        return false;
      });
      if (!matched) return false;
    }
    return true;
  };

  Task.find = (filter = {}) => {
    const matched = Array.from(records.values())
      .filter((doc) => matchesFilter(doc, filter))
      .map((doc) => ({ ...doc }));

    return {
      sort(sortSpec = {}) {
        const sorted = [...matched];
        if (sortSpec.createdAt === -1) {
          sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else if (sortSpec.createdAt === 1) {
          sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        } else if (sortSpec.dueDate === 1) {
          sorted.sort((a, b) => {
            if (!a.dueDate && !b.dueDate) return new Date(b.createdAt) - new Date(a.createdAt);
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(a.dueDate) - new Date(b.dueDate);
          });
        }
        return Promise.resolve(sorted);
      },
    };
  };

  Task.findById = async (id) => {
    const doc = records.get(String(id));
    return doc ? { ...doc } : null;
  };

  Task.create = async (payload) => {
    const modelDoc = new Task(payload);
    await modelDoc.validate();
    const obj = modelDoc.toObject();
    obj._id = String(obj._id);
    obj.createdAt = new Date().toISOString();
    obj.updatedAt = obj.createdAt;
    records.set(obj._id, obj);
    return { ...obj };
  };

  Task.findByIdAndUpdate = async (id, updates) => {
    const existing = records.get(String(id));
    if (!existing) return null;

    const merged = { ...existing, ...updates };
    const modelDoc = new Task(merged);
    await modelDoc.validate();
    const validated = modelDoc.toObject();
    validated._id = String(existing._id);
    validated.createdAt = existing.createdAt;
    validated.updatedAt = new Date().toISOString();
    records.set(validated._id, validated);
    return { ...validated };
  };

  Task.findByIdAndDelete = async (id) => {
    const existing = records.get(String(id));
    if (!existing) return null;
    records.delete(String(id));
    return { ...existing };
  };

  Task.deleteMany = async () => {
    records.clear();
  };

  return function restore() {
    Task.find = origFind;
    Task.findById = origFindById;
    Task.create = origCreate;
    Task.findByIdAndUpdate = origFindByIdAndUpdate;
    Task.findByIdAndDelete = origFindByIdAndDelete;
    Task.deleteMany = origDeleteMany;
  };
}

describe('Task Model Schema & DB Config Resilience', () => {
  it('connectDB throws a clear error when MONGO_URI is missing', async () => {
    await assert.rejects(() => connectDB(''), /MONGO_URI environment variable is missing/i);
  });

  it('validates required title, trims whitespace, and enforces max length', async () => {
    const emptyTask = new Task({ title: '   ' });
    await assert.rejects(() => emptyTask.validate(), (err) => err.name === 'ValidationError');

    const longTask = new Task({ title: 'a'.repeat(101) });
    await assert.rejects(() => longTask.validate(), (err) => err.name === 'ValidationError');

    const validTask = new Task({ title: '  Deploy Frigga API  ', priority: 'high' });
    await validTask.validate();
    assert.equal(validTask.title, 'Deploy Frigga API');
    assert.equal(validTask.status, 'todo');
    assert.equal(validTask.completed, false);
    assert.equal(validTask.priority, 'high');
  });

  it('rejects invalid status and priority enums on Mongoose Task model', async () => {
    const badStatus = new Task({ title: 'Test', status: 'archived' });
    await assert.rejects(() => badStatus.validate(), (err) => err.name === 'ValidationError');

    const badPriority = new Task({ title: 'Test', priority: 'urgent' });
    await assert.rejects(() => badPriority.validate(), (err) => err.name === 'ValidationError');
  });

  it('synchronizes status and completed fields in Mongoose pre-validate hook', async () => {
    const t1 = new Task({ title: 'Done via status', status: 'completed' });
    await t1.validate();
    assert.equal(t1.completed, true);

    const t2 = new Task({ title: 'Done via boolean', completed: true });
    await t2.validate();
    assert.equal(t2.status, 'completed');
  });
});

describe('Frigga Task Manager REST API Integration', () => {
  let server;
  let baseUrl;
  let usingLiveMongo = false;
  let restoreDouble = null;

  before(async () => {
    const candidateUri =
      process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017/frigga_task_manager_test';

    try {
      await mongoose.connect(candidateUri, { serverSelectionTimeoutMS: 1200 });
      usingLiveMongo = true;
      console.log(`[Tests] Connected to live MongoDB at ${candidateUri}`);
    } catch {
      usingLiveMongo = false;
      restoreDouble = installInMemoryTaskDouble();
      console.log(
        '[Tests] Local MongoDB unavailable; running Express + Mongoose validation suite with in-memory Task repository double.'
      );
    }

    const app = createApp();
    const started = await startEphemeralServer(app);
    server = started.server;
    baseUrl = started.baseUrl;
  });

  beforeEach(async () => {
    await Task.deleteMany({});
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (restoreDouble) {
      restoreDouble();
    }
    if (usingLiveMongo) {
      await disconnectDB();
    }
  });

  it('GET /api/health reports database connection status accurately', async () => {
    const res = await httpJson(`${baseUrl}/api/health`);
    if (usingLiveMongo) {
      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.equal(res.body.status, 'OK');
      assert.equal(res.body.database.status, 'connected');
    } else {
      assert.equal(res.status, 503);
      assert.equal(res.body.success, false);
      assert.equal(res.body.status, 'DEGRADED');
      assert.equal(res.body.database.status, 'disconnected');
    }
  });

  it('returns consistent 404 JSON for unknown routes and 400 JSON for malformed JSON', async () => {
    const notFound = await httpJson(`${baseUrl}/api/unknown-endpoint`);
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.success, false);
    assert.match(notFound.body.message, /Route not found/);
    assert.ok(Array.isArray(notFound.body.errors));

    const badJson = await httpJson(`${baseUrl}/api/tasks`, {
      method: 'POST',
      rawBody: '{"title": "broken json"',
    });
    assert.equal(badJson.status, 400);
    assert.equal(badJson.body.success, false);
    assert.equal(badJson.body.message, 'Malformed JSON in request body');
  });

  it('POST /api/tasks creates a valid task and rejects invalid payloads with 400', async () => {
    const invalidEmpty = await httpJson(`${baseUrl}/api/tasks`, {
      method: 'POST',
      body: { title: '   ', priority: 'invalid', dueDate: 'not-a-date' },
    });
    assert.equal(invalidEmpty.status, 400);
    assert.equal(invalidEmpty.body.success, false);
    assert.ok(invalidEmpty.body.errors.length >= 3);

    const created = await httpJson(`${baseUrl}/api/tasks`, {
      method: 'POST',
      body: {
        title: '  Audit MERN API  ',
        description: 'Verify CRUD and validation',
        status: 'in-progress',
        priority: 'high',
        dueDate: '2026-12-31',
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.success, true);
    assert.equal(created.body.data.title, 'Audit MERN API');
    assert.equal(created.body.data.status, 'in-progress');
    assert.equal(created.body.data.priority, 'high');
    assert.equal(created.body.data.completed, false);
    assert.ok(created.body.data._id);
  });

  it('GET /api/tasks supports listing and filtering by status, priority, and search', async () => {
    await httpJson(`${baseUrl}/api/tasks`, {
      method: 'POST',
      body: { title: 'Alpha task', status: 'todo', priority: 'low' },
    });
    await httpJson(`${baseUrl}/api/tasks`, {
      method: 'POST',
      body: { title: 'Beta security fix', status: 'in-progress', priority: 'high' },
    });

    const allRes = await httpJson(`${baseUrl}/api/tasks`);
    assert.equal(allRes.status, 200);
    assert.equal(allRes.body.success, true);
    assert.equal(allRes.body.count, 2);

    const filteredRes = await httpJson(
      `${baseUrl}/api/tasks?status=in-progress&priority=high&search=security`
    );
    assert.equal(filteredRes.status, 200);
    assert.equal(filteredRes.body.count, 1);
    assert.equal(filteredRes.body.data[0].title, 'Beta security fix');

    const badFilter = await httpJson(`${baseUrl}/api/tasks?status=invalid`);
    assert.equal(badFilter.status, 400);
    assert.equal(badFilter.body.success, false);
  });

  it('GET/PUT/PATCH /api/tasks/:id handle updates, status toggles, invalid ObjectIds (400), and missing IDs (404)', async () => {
    const invalidIdRes = await httpJson(`${baseUrl}/api/tasks/not-a-valid-id`);
    assert.equal(invalidIdRes.status, 400);
    assert.equal(invalidIdRes.body.success, false);
    assert.equal(invalidIdRes.body.message, 'Invalid task ID format');

    const missingId = new mongoose.Types.ObjectId().toString();
    const notFoundRes = await httpJson(`${baseUrl}/api/tasks/${missingId}`);
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundRes.body.success, false);

    const created = await httpJson(`${baseUrl}/api/tasks`, {
      method: 'POST',
      body: { title: 'Initial Title', priority: 'medium' },
    });
    const taskId = created.body.data._id;

    // PATCH toggle completion -> syncs status to 'completed'
    const toggled = await httpJson(`${baseUrl}/api/tasks/${taskId}`, {
      method: 'PATCH',
      body: { completed: true },
    });
    assert.equal(toggled.status, 200);
    assert.equal(toggled.body.data.completed, true);
    assert.equal(toggled.body.data.status, 'completed');

    // PUT edit fields
    const updated = await httpJson(`${baseUrl}/api/tasks/${taskId}`, {
      method: 'PUT',
      body: { title: 'Updated Title', status: 'todo', priority: 'high' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.title, 'Updated Title');
    assert.equal(updated.body.data.status, 'todo');
    assert.equal(updated.body.data.completed, false);
    assert.equal(updated.body.data.priority, 'high');

    // Empty PUT body -> 400
    const emptyPut = await httpJson(`${baseUrl}/api/tasks/${taskId}`, {
      method: 'PUT',
      body: {},
    });
    assert.equal(emptyPut.status, 400);
  });

  it('DELETE /api/tasks/:id deletes an existing task and returns 404 on repeat delete', async () => {
    const created = await httpJson(`${baseUrl}/api/tasks`, {
      method: 'POST',
      body: { title: 'Temporary task' },
    });
    const taskId = created.body.data._id;

    const firstDelete = await httpJson(`${baseUrl}/api/tasks/${taskId}`, {
      method: 'DELETE',
    });
    assert.equal(firstDelete.status, 200);
    assert.equal(firstDelete.body.success, true);

    const secondDelete = await httpJson(`${baseUrl}/api/tasks/${taskId}`, {
      method: 'DELETE',
    });
    assert.equal(secondDelete.status, 404);
    assert.equal(secondDelete.body.success, false);

    const invalidDelete = await httpJson(`${baseUrl}/api/tasks/bad-id`, {
      method: 'DELETE',
    });
    assert.equal(invalidDelete.status, 400);
  });
});
