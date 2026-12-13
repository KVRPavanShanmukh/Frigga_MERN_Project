import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  checkHealth,
  deleteTask,
  fetchTasks,
  patchTask,
  toggleTaskCompletion,
} from './api';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import './App.css';

const DEFAULT_FILTERS = {
  search: '',
  status: 'all',
  priority: 'all',
  sort: 'newest',
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [toast, setToast] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [busyTaskIds, setBusyTaskIds] = useState({});
  const [health, setHealth] = useState({ status: 'checking', label: 'Checking API...' });

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadHealth = useCallback(async () => {
    try {
      const result = await checkHealth();
      if (result?.success) {
        setHealth({ status: 'ok', label: 'API & DB Connected' });
      } else {
        setHealth({ status: 'degraded', label: 'DB Disconnected' });
      }
    } catch {
      setHealth({ status: 'offline', label: 'API Offline' });
    }
  }, []);

  const loadTasks = useCallback(async ({ showSpinner = true } = {}) => {
    if (showSpinner) {
      setLoading(true);
    }
    setLoadError('');
    try {
      const data = await fetchTasks();
      setTasks(data);
    } catch (err) {
      setLoadError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const [healthRes, tasksRes] = await Promise.allSettled([checkHealth(), fetchTasks()]);
      if (!active) return;

      if (healthRes.status === 'fulfilled' && healthRes.value?.success) {
        setHealth({ status: 'ok', label: 'API & DB Connected' });
      } else if (healthRes.status === 'fulfilled') {
        setHealth({ status: 'degraded', label: 'DB Disconnected' });
      } else {
        setHealth({ status: 'offline', label: 'API Offline' });
      }

      if (tasksRes.status === 'fulfilled') {
        setTasks(tasksRes.value);
        setLoadError('');
      } else {
        setLoadError(tasksRes.reason?.message || 'Failed to load tasks');
      }
      setLoading(false);
    }

    initialize();
    return () => {
      active = false;
    };
  }, []);

  const setTaskBusy = (id, busy) => {
    setBusyTaskIds((prev) => {
      if (busy) return { ...prev, [id]: true };
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleTaskCreated = (createdTask) => {
    setTasks((prev) => [createdTask, ...prev]);
    setShowCreateForm(false);
    showToast('success', `Task "${createdTask.title}" created.`);
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks((prev) => prev.map((t) => (t._id === updatedTask._id ? updatedTask : t)));
    showToast('success', `Task "${updatedTask.title}" updated.`);
  };

  const handleToggleComplete = async (task) => {
    const nextCompleted = !task.completed;
    const previousTasks = tasks;

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) =>
        t._id === task._id
          ? { ...t, completed: nextCompleted, status: nextCompleted ? 'completed' : 'todo' }
          : t
      )
    );
    setTaskBusy(task._id, true);

    try {
      const updated = await toggleTaskCompletion(task._id, nextCompleted);
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err) {
      setTasks(previousTasks);
      showToast('error', err.message || 'Failed to update task status');
    } finally {
      setTaskBusy(task._id, false);
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    const previousTasks = tasks;

    setTasks((prev) =>
      prev.map((t) =>
        t._id === task._id
          ? { ...t, status: newStatus, completed: newStatus === 'completed' }
          : t
      )
    );
    setTaskBusy(task._id, true);

    try {
      const updated = await patchTask(task._id, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err) {
      setTasks(previousTasks);
      showToast('error', err.message || 'Failed to update task status');
    } finally {
      setTaskBusy(task._id, false);
    }
  };

  const handleDeleteTask = async (id) => {
    setTaskBusy(id, true);
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
      showToast('success', 'Task deleted.');
    } catch (err) {
      showToast('error', err.message || 'Failed to delete task');
    } finally {
      setTaskBusy(id, false);
    }
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed || t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
    const highPriority = tasks.filter((t) => t.priority === 'high' && !t.completed).length;
    return { total, completed, inProgress, highPriority };
  }, [tasks]);

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.sort !== 'newest';

  const filteredTasks = useMemo(() => {
    const searchLower = filters.search.trim().toLowerCase();
    const priorityRank = { high: 0, medium: 1, low: 2 };

    const matching = tasks.filter((task) => {
      const status = task.status || (task.completed ? 'completed' : 'todo');
      const priority = task.priority || 'medium';

      if (filters.status !== 'all' && status !== filters.status) return false;
      if (filters.priority !== 'all' && priority !== filters.priority) return false;

      if (searchLower) {
        const titleMatch = (task.title || '').toLowerCase().includes(searchLower);
        const descMatch = (task.description || '').toLowerCase().includes(searchLower);
        if (!titleMatch && !descMatch) return false;
      }

      return true;
    });

    return [...matching].sort((a, b) => {
      if (filters.sort === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (filters.sort === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return new Date(b.createdAt) - new Date(a.createdAt);
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (filters.sort === 'priority') {
        const diff =
          (priorityRank[a.priority] ?? 1) - (priorityRank[b.priority] ?? 1);
        if (diff !== 0) return diff;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [tasks, filters]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-brand">
          <div>
            <h1>Frigga Task Manager</h1>
            <p className="header-subtitle">Full-Stack MERN Task &amp; Workflow Tracker</p>
          </div>
          <div className="header-actions">
            <button
              type="button"
              onClick={loadHealth}
              className={`health-pill health-${health.status}`}
              title="Click to refresh backend health status"
            >
              <span className="health-dot" />
              {health.label}
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm((prev) => !prev)}
              className="btn btn-primary"
            >
              {showCreateForm ? 'Close Form' : '+ New Task'}
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Total Tasks</span>
            <strong className="stat-value">{stats.total}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">In Progress</span>
            <strong className="stat-value">{stats.inProgress}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Completed</span>
            <strong className="stat-value">{stats.completed}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Open High Priority</span>
            <strong className="stat-value">{stats.highPriority}</strong>
          </div>
        </div>
      </header>

      {toast && (
        <div
          className={`toast-banner toast-${toast.type}`}
          role={toast.type === 'error' ? 'alert' : 'status'}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        </div>
      )}

      {showCreateForm && (
        <section className="create-section">
          <TaskForm
            onSave={handleTaskCreated}
            onCancel={() => setShowCreateForm(false)}
          />
        </section>
      )}

      <section className="card toolbar" aria-label="Filter and sort tasks">
        <div className="toolbar-search">
          <input
            type="search"
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            placeholder="Search tasks by title or description..."
            aria-label="Search tasks"
          />
        </div>

        <div className="toolbar-controls">
          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
          >
            <option value="all">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={filters.priority}
            onChange={(e) => setFilters((prev) => ({ ...prev, priority: e.target.value }))}
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            aria-label="Sort tasks"
            value={filters.sort}
            onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="priority">Priority (High to Low)</option>
            <option value="dueDate">Due Date (Earliest)</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setFilters(DEFAULT_FILTERS)}
            >
              Clear
            </button>
          )}
        </div>
      </section>

      <main>
        <TaskList
          tasks={filteredTasks}
          loading={loading}
          error={loadError}
          hasActiveFilters={hasActiveFilters}
          onRetry={() => {
            loadHealth();
            loadTasks();
          }}
          onResetFilters={() => setFilters(DEFAULT_FILTERS)}
          onCreateClick={() => setShowCreateForm(true)}
          onToggleComplete={handleToggleComplete}
          onStatusChange={handleStatusChange}
          onUpdated={handleTaskUpdated}
          onDelete={handleDeleteTask}
          busyTaskIds={busyTaskIds}
        />
      </main>
    </div>
  );
}
