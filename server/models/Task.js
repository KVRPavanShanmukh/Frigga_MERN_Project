const mongoose = require('mongoose');

const TASK_STATUSES = Object.freeze(['todo', 'in-progress', 'completed']);
const TASK_PRIORITIES = Object.freeze(['low', 'medium', 'high']);

/**
 * Task Schema
 * Represents a single task in the Frigga Task Manager application.
 */
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [1, 'Title cannot be empty'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: `Status must be one of: ${TASK_STATUSES.join(', ')}`,
      },
      default: 'todo',
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`,
      },
      default: 'medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

taskSchema.index({ createdAt: -1 });
taskSchema.index({ status: 1, priority: 1 });

// Keep `status` and `completed` synchronized automatically on save
taskSchema.pre('validate', function syncStatusAndCompleted() {
  if (this.isModified('status') && !this.isModified('completed')) {
    this.completed = this.status === 'completed';
  } else if (this.isModified('completed') && !this.isModified('status')) {
    if (this.completed) {
      this.status = 'completed';
    } else if (this.status === 'completed') {
      this.status = 'todo';
    }
  } else if (this.status === 'completed' && !this.completed) {
    this.completed = true;
  } else if (this.completed && this.status !== 'completed') {
    this.status = 'completed';
  }
});

const Task = mongoose.model('Task', taskSchema);
Task.STATUSES = TASK_STATUSES;
Task.PRIORITIES = TASK_PRIORITIES;

module.exports = Task;
