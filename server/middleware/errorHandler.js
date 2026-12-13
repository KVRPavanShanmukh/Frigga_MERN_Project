/**
 * Custom operational error with HTTP status code and structured field errors.
 */
class AppError extends Error {
  /**
   * @param {string} message
   * @param {number} [statusCode=500]
   * @param {Array<{ field?: string, message: string }>} [errors=[]]
   */
  constructor(message, statusCode = 500, errors = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errors = Array.isArray(errors) ? errors : [];
  }
}

/**
 * 404 fallback middleware for unmatched API routes.
 */
function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Centralized Express error-handling middleware.
 * Returns a consistent JSON structure: { success: false, message, errors }.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = Array.isArray(err.errors) ? err.errors : [];

  // Malformed JSON payload from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON in request body';
    errors = [{ field: 'body', message: 'Request body must be valid JSON' }];
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request payload exceeds size limit';
    errors = [{ field: 'body', message: 'Payload too large' }];
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier';
    errors = [{ field: err.path || 'id', message: `Invalid value for ${err.path || 'id'}` }];
  } else if (statusCode >= 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal server error';
    errors = [];
  }

  if (statusCode >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
