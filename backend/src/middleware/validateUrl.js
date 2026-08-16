/**
 * SikatVideo - URL Validation & Platform Detection Middleware
 */

const { detectPlatformFromUrl } = require('../config/platforms');
const { formatErrorResponse, cleanMediaUrl } = require('../utils/helpers');
const { ERROR_CODES } = require('../utils/constants');

function validateUrl(req, res, next) {
  const rawUrl = req.body.url || req.query.url;

  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return res.status(400).json(
      formatErrorResponse(
        ERROR_CODES.INVALID_URL,
        'Harap masukkan URL tautan video yang ingin diunduh.'
      )
    );
  }

  const cleanedUrl = cleanMediaUrl(rawUrl);
  const platform = detectPlatformFromUrl(cleanedUrl);

  if (!platform) {
    return res.status(400).json(
      formatErrorResponse(
        ERROR_CODES.PLATFORM_NOT_SUPPORTED,
        'Link tidak didukung. SikatVideo mendukung TikTok, Instagram, YouTube, Facebook, Pinterest, Twitter/X, dan Threads.'
      )
    );
  }

  req.cleanedUrl = cleanedUrl;
  req.detectedPlatform = platform;
  next();
}

module.exports = validateUrl;
