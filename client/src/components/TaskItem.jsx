import { useState } from 'react';
import { toggleTaskCompletion, deleteTask } from '../api';

/**
 * TaskItem - Component representing a single task.
 *
 * Props:
 *   task      - Task object from the backend
 *   onUpdate  - Callback when task is updated (refresh list)
 *   onDelete  - Callback when task is deleted (refresh list)
 */
export default function TaskItem({ task, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');

  const handleToggle = async () => {
    setError('');
    try {
      await toggleTaskCompletion(task._id, !task.completed);
      onUpdate();
    } catch (err) {
      setError(err.message || 'Failed to update task');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }
    setError('');
    try {
      await deleteTask(task._id);
      onDelete();
    } catch (err) {
      setError(err.message || 'Failed to delete task');
    }
  };

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      {isEditing ? (
        <TaskForm
          task={task}
          onSave={() => {
            setIsEditing(false);
            onUpdate();
          }}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <>
          <div className="task-content">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={handleToggle}
              aria-label="Mark task as complete"
            />
            <span className="task-title">{task.title}</span>
            {task.description && (
              <span className="task-description">{task.description}</span>
            )}
          </div>
          <div className="task-actions">
            {error && <div className="error-message">{error}</div>}
            <button onClick={handleDelete} className="btn btn-danger">
              Delete
            </button>
            <button onClick={() => setIsEditing(true)} className="btn btn-secondary">
              Edit
            </button>
          </div>
        </>
      )}
    </div>
  );
}