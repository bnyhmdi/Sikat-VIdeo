/**
 * SikatVideo - Global Centralized Error Handling Middleware
 */

const logger = require('../utils/logger');
const { formatErrorResponse } = require('../utils/helpers');
const { ERROR_CODES } = require('../utils/constants');

function errorHandler(err, req, res, next) {
  logger.error(`Unhandled API Error on [${req.method} ${req.originalUrl}]:`, err);

  const statusCode = err.status || err.statusCode || 500;
  const errorCode = err.code || ERROR_CODES.INTERNAL_ERROR;
  const message = err.message || 'Terjadi kesalahan internal pada server.';

  res.status(statusCode).json(
    formatErrorResponse(errorCode, message, err.stack)
  );
}

module.exports = errorHandler;
