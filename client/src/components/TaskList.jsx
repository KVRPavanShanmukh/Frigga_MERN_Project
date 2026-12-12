import { useState, useEffect } from 'react';
import TaskForm from './TaskForm';
import TaskItem from './TaskItem';
import { fetchTasks } from '../api';

/**
 * TaskList - Component that displays all tasks and manages the task state.
 *
 * Handles:
 *   - Fetching tasks from the API
 *   - Displaying a list of TaskItem components
 *   - Showing a TaskForm for creating new tasks
 *   - Refreshing the list when tasks change
 */
export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  /**
   * Fetch all tasks from the backend API.
   * Runs on component mount and whenever we need to refresh.
   */
  const loadTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message || 'Failed to load tasks. Is the backend server running?');
    } finally {
      setLoading(false);
    }
  };

  // Load tasks when component mounts
  useEffect(() => {
    loadTasks();
  }, []);

  const handleTaskAdded = () => {
    setShowForm(false);
    loadTasks();
  };

  const handleTaskUpdated = () => {
    loadTasks();
  };

  const handleTaskDeleted = () => {
    loadTasks();
  };

  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">{error}</div>
        <button onClick={loadTasks} className="btn btn-primary">Retry</button>
      </div>
    );
  }

  return (
    <div className="task-list">
      <h1>Task Manager</h1>

      {showForm && (
        <TaskForm onSave={handleTaskAdded} onCancel={() => setShowForm(false)} />
      )}

      <button
        onClick={() => setShowForm(!showForm)}
        className="btn btn-primary"
      >
        {showForm ? 'Cancel' : '+ Add New Task'}
      </button>

      {tasks.length === 0 && (
        <div className="empty-state">
          <p>No tasks yet. Add your first task!</p>
        </div>
      )}

      {tasks.length > 0 && (
        <>
          <div className="task-stats">
            <span>
              {tasks.filter((t) => t.completed).length} of {tasks.length} completed
            </span>
          </div>
          <div className="task-items">
            {tasks.map((task) => (
              <TaskItem
                key={task._id}
                task={task}
                onUpdate={handleTaskUpdated}
                onDelete={handleTaskDeleted}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}