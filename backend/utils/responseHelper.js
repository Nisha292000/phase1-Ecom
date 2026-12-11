const MESSAGES = require('../constants/messages');

/**
 * Send a standardized success JSON response
 * @param {Object} res - Express response object
 * @param {Object} options
 * @param {*} [options.data=null] - Payload data
 * @param {string} [options.message=''] - Informative success message
 * @param {number} [options.statusCode=200] - HTTP status code
 * @param {number} [options.count] - Optional item count
 * @param {Object} [options.meta] - Optional pagination or metadata
 */
const sendSuccess = (res, { data = null, message = '', statusCode = 200, count, meta } = {}) => {
  const response = {
    success: true,
    message,
    data,
  };

  if (count !== undefined) {
    response.count = count;
  }

  if (meta !== undefined) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send a standardized error JSON response
 * @param {Object} res - Express response object
 * @param {Object} options
 * @param {string} [options.message=''] - Error message
 * @param {number} [options.statusCode=500] - HTTP status code
 * @param {*} [options.error=null] - Raw error details (hidden in production)
 * @param {Array} [options.errors] - Form/Validation field errors array
 */
const sendError = (
  res,
  {
    message = MESSAGES.COMMON.SERVER_ERROR,
    statusCode = 500,
    error = null,
    errors = null,
  } = {}
) => {
  const response = {
    success: false,
    message,
  };

  if (errors && Array.isArray(errors)) {
    response.errors = errors;
  }

  if (error && process.env.NODE_ENV !== 'production') {
    response.debug = error.message || error;
  }

  return res.status(statusCode).json(response);
};

/**
 * asyncHandler: Wraps async express routes to eliminate repetitive try-catch blocks
 * Automatically forwards errors to the centralized error middleware.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  sendSuccess,
  sendError,
  asyncHandler,
};
