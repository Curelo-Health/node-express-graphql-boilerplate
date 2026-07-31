const config = require('../config');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');

// Converts unknown/thrown errors into a consistent ApiError shape
const errorConverter = (err, req, res, next) => {
  let error = err;
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || 'Internal Server Error';
    error = new ApiError(statusCode, message, false, err.stack);
  }
  next(error);
};

// Final handler that sends the response
// `_next` (unused) kept: Express detects error-handling middleware by 4-arg arity
const errorHandler = (err, req, res, _next) => {
  let { statusCode, message } = err;
  if (config.env === 'production' && !err.isOperational) {
    statusCode = 500;
    message = 'Internal Server Error';
  }

  logger.error(err.stack || message);

  res.status(statusCode || 500).json({
    success: false,
    message,
    ...(config.env !== 'production' && { stack: err.stack }),
  });
};

module.exports = { errorConverter, errorHandler };
