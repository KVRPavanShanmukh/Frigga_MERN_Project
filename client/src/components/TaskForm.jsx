import { useState } from 'react';
import { createTask, updateTask } from '../api';

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

function formatDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

/**
 * TaskForm - Form component for creating or editing a task with inline validation.
 */
export default function TaskForm({ onSave, task = null, onCancel }) {
  const [title, setTitle] = useState(task ? task.title : '');
  const [description, setDescription] = useState(task ? task.description || '' : '');
  const [status, setStatus] = useState(
    task ? task.status || (task.completed ? 'completed' : 'todo') : 'todo'
  );
  const [priority, setPriority] = useState(task ? task.priority || 'medium' : 'medium');
  const [dueDate, setDueDate] = useState(task ? formatDateInput(task.dueDate) : '');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      errors.title = 'Title is required';
    } else if (trimmedTitle.length > 100) {
      errors.title = 'Title cannot exceed 100 characters';
    }

    if (trimmedDescription.length > 500) {
      errors.description = 'Description cannot exceed 500 characters';
    }

    if (dueDate) {
      const parsed = new Date(dueDate);
      if (Number.isNaN(parsed.getTime())) {
        errors.dueDate = 'Please enter a valid due date';
      }
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate || null,
      };

      const savedTask = task
        ? await updateTask(task._id, payload)
        : await createTask(payload);

      if (!task) {
        setTitle('');
        setDescription('');
        setStatus('todo');
        setPriority('medium');
        setDueDate('');
      }

      onSave(savedTask);
    } catch (err) {
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        const mapped = {};
        for (const item of err.errors) {
          if (item.field) mapped[item.field] = item.message;
        }
        setFieldErrors(mapped);
      }
      setFormError(err.message || 'Failed to save task');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card task-form-card">
      <div className="card-header">
        <h3>{task ? 'Edit Task' : 'Create New Task'}</h3>
      </div>

      {formError && (
        <div className="error-message" role="alert">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <div className="label-row">
            <label htmlFor={task ? `title-${task._id}` : 'title-new'}>Title *</label>
            <span className="char-count">{title.trim().length}/100</span>
          </div>
          <input
            type="text"
            id={task ? `title-${task._id}` : 'title-new'}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (fieldErrors.title) setFieldErrors((prev) => ({ ...prev, title: '' }));
            }}
            placeholder="e.g., Go to market for purchasing groceries.."
            maxLength={120}
            aria-invalid={Boolean(fieldErrors.title)}
          />
          {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
        </div>

        <div className="form-group">
          <div className="label-row">
            <label htmlFor={task ? `desc-${task._id}` : 'desc-new'}>Description</label>
            <span className="char-count">{description.trim().length}/500</span>
          </div>
          <textarea
            id={task ? `desc-${task._id}` : 'desc-new'}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (fieldErrors.description) {
                setFieldErrors((prev) => ({ ...prev, description: '' }));
              }
            }}
            placeholder="Add context, acceptance criteria, or notes (optional)"
            rows={3}
          />
          {fieldErrors.description && (
            <span className="field-error">{fieldErrors.description}</span>
          )}
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor={task ? `status-${task._id}` : 'status-new'}>Status</label>
            <select
              id={task ? `status-${task._id}` : 'status-new'}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor={task ? `priority-${task._id}` : 'priority-new'}>Priority</label>
            <select
              id={task ? `priority-${task._id}` : 'priority-new'}
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor={task ? `due-${task._id}` : 'due-new'}>Due Date</label>
            <input
              type="date"
              id={task ? `due-${task._id}` : 'due-new'}
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                if (fieldErrors.dueDate) setFieldErrors((prev) => ({ ...prev, dueDate: '' }));
              }}
            />
            {fieldErrors.dueDate && <span className="field-error">{fieldErrors.dueDate}</span>}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={isSubmitting} className="btn btn-primary">
            {isSubmitting ? 'Saving...' : task ? 'Save Changes' : 'Create Task'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
