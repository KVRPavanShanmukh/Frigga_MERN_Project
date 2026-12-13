import TaskItem from './TaskItem';

function TaskSkeleton() {
  return (
    <div className="task-skeleton-list" aria-label="Loading tasks">
      {[1, 2, 3].map((item) => (
        <div key={item} className="task-skeleton-card">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line skeleton-desc" />
        </div>
      ))}
    </div>
  );
}

/**
 * TaskList - Renders loading skeletons, empty states, or the filtered list of TaskItem cards.
 */
export default function TaskList({
  tasks,
  loading,
  error,
  hasActiveFilters,
  onRetry,
  onResetFilters,
  onCreateClick,
  onToggleComplete,
  onStatusChange,
  onUpdated,
  onDelete,
  busyTaskIds = {},
}) {
  if (loading) {
    return <TaskSkeleton />;
  }

  if (error && tasks.length === 0) {
    return (
      <div className="card error-container" role="alert">
        <p className="error-heading">Could not load tasks</p>
        <p className="error-subtext">{error}</p>
        <button type="button" onClick={onRetry} className="btn btn-primary">
          Retry Connection Bro
        </button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="card empty-state">
        {hasActiveFilters ? (
          <>
            <h3>No matching tasks</h3>
            <p>Try clearing or adjusting your search and filter criteria.</p>
            <button type="button" onClick={onResetFilters} className="btn btn-secondary">
              Reset Filters
            </button>
          </>
        ) : (
          <>
            <h3>No tasks yet</h3>
            <p>Ahaa! Create your first task to start organizing your workflow!.</p>
            {onCreateClick && (
              <button type="button" onClick={onCreateClick} className="btn btn-primary">
                + Add Your Task
              </button>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="task-items">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          isBusy={Boolean(busyTaskIds[task._id])}
          onToggleComplete={onToggleComplete}
          onStatusChange={onStatusChange}
          onUpdated={onUpdated}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
