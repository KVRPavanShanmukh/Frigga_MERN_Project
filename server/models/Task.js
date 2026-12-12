const mongoose = require('mongoose');

/**
 * Task Schema
 * Represents a single task in the Task Manager application.
 *
 * Fields:
 *   title       - Short task title (required, string)
 *   description - Longer description of the task (optional, string)
 *   completed   - Whether the task is done (boolean, default: false)
 *   createdAt   - Timestamp when the task was created (auto-generated)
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
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

module.exports = mongoose.model('Task', taskSchema);