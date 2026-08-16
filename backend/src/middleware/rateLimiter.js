/**
 * SikatVideo - Rate Limiter Middleware Configuration
 */

const rateLimit = require('express-rate-limit');
const config = require('../config');
const { formatErrorResponse } = require('../utils/helpers');
const { ERROR_CODES, ERROR_MESSAGES } = require('../utils/constants');

const globalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json(
      formatErrorResponse(
        ERROR_CODES.RATE_LIMITED,
        ERROR_MESSAGES[ERROR_CODES.RATE_LIMITED]
      )
    );
  }
});

const infoLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.infoMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json(
      formatErrorResponse(
        ERROR_CODES.RATE_LIMITED,
        'Terlalu banyak permintaan cek info video. Mohon tunggu 1 menit.'
      )
    );
  }
});

const downloadLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.downloadMax,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json(
      formatErrorResponse(
        ERROR_CODES.RATE_LIMITED,
        'Batas download bersamaan tercapai (maksimal 5 download per menit per IP).'
      )
    );
  }
});

module.exports = {
  globalLimiter,
  infoLimiter,
  downloadLimiter
};
