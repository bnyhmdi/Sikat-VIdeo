/**
 * SikatVideo - Security & Header Middleware
 */

const helmet = require('helmet');

const securityMiddleware = helmet({
  contentSecurityPolicy: false, // Allow streaming media to frontend
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginEmbedderPolicy: false
});

module.exports = securityMiddleware;
