import { useState } from 'react';
import TaskForm from './TaskForm';

const STATUS_LABELS = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  completed: 'Completed',
};

const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

function formatDisplayDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function isTaskOverdue(task) {
  if (!task.dueDate || task.completed || task.status === 'completed') return false;
  const due = new Date(task.dueDate);
  if (Number.isNaN(due.getTime())) return false;
  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);
  return due < todayUtc;
}

/**
 * TaskItem - Displays a single task card with status, priority, due date,
 * inline editing, completion toggle, and confirmation-guarded deletion.
 */
export default function TaskItem({
  task,
  onToggleComplete,
  onStatusChange,
  onUpdated,
  onDelete,
  isBusy = false,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const effectiveStatus = task.status || (task.completed ? 'completed' : 'todo');
  const effectivePriority = task.priority || 'medium';
  const formattedDue = formatDisplayDate(task.dueDate);
  const overdue = isTaskOverdue(task);

  if (isEditing) {
    return (
      <div className="task-item task-item-editing">
        <TaskForm
          key={task._id}
          task={task}
          onSave={(updatedTask) => {
            setIsEditing(false);
            onUpdated(updatedTask);
          }}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <article className={`task-item ${task.completed ? 'completed' : ''}`}>
      <div className="task-main">
        <input
          type="checkbox"
          className="task-checkbox"
          checked={Boolean(task.completed)}
          disabled={isBusy}
          onChange={() => onToggleComplete(task)}
          aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />

        <div className="task-body">
          <div className="task-title-row">
            <h3 className="task-title">{task.title}</h3>
            <div className="task-badges">
              <span className={`badge badge-priority-${effectivePriority}`}>
                {PRIORITY_LABELS[effectivePriority] || 'Medium'}
              </span>
              <span className={`badge badge-status-${effectiveStatus}`}>
                {STATUS_LABELS[effectiveStatus] || 'To Do'}
              </span>
              {formattedDue && (
                <span className={`badge ${overdue ? 'badge-overdue' : 'badge-due'}`}>
                  {overdue ? `Overdue · ${formattedDue}` : `Due ${formattedDue}`}
                </span>
              )}
            </div>
          </div>

          {task.description && <p className="task-description">{task.description}</p>}

          <div className="task-meta">
            <span>Created {formatDisplayDate(task.createdAt) || 'just now'}</span>
            {task.updatedAt && task.updatedAt !== task.createdAt && (
              <span> · Updated {formatDisplayDate(task.updatedAt)}</span>
            )}
          </div>
        </div>
      </div>

      <div className="task-actions">
        <select
          className="status-select"
          aria-label={`Change status for ${task.title}`}
          value={effectiveStatus}
          disabled={isBusy}
          onChange={(e) => onStatusChange(task, e.target.value)}
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        <button
          type="button"
          onClick={() => setIsEditing(true)}
          disabled={isBusy}
          className="btn btn-secondary btn-sm"
        >
          Edit
        </button>

        {confirmDelete ? (
          <div className="delete-confirm-group">
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);
                onDelete(task._id);
              }}
              disabled={isBusy}
              className="btn btn-danger btn-sm"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              disabled={isBusy}
              className="btn btn-ghost btn-sm"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            disabled={isBusy}
            className="btn btn-danger btn-sm"
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}
