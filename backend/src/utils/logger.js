/**
 * SikatVideo - Winston Logger Configuration
 * Handles both standard Node environments and serverless (Vercel)
 */

const winston = require('winston');
const path = require('path');
const fs = require('fs');
const os = require('os');

const isVercel = Boolean(process.env.VERCEL);
const LOGS_DIR = isVercel ? path.join(os.tmpdir(), 'sikat_logs') : path.resolve(__dirname, '..', '..', 'logs');

try {
  if (!fs.existsSync(LOGS_DIR)) {
    fs.mkdirSync(LOGS_DIR, { recursive: true });
  }
} catch (e) {
  // Gracefully fallback if filesystem is read-only
}

const customFormat = winston.format.printf(({ level, message, timestamp, stack }) => {
  return `[${timestamp}] [${level.toUpperCase()}]: ${stack || message}`;
});

const transports = [
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.timestamp({ format: 'HH:mm:ss' }),
      winston.format.printf(({ level, message, timestamp, stack }) => {
        return `⚡ [${timestamp}] ${level}: ${stack || message}`;
      })
    )
  })
];

// In non-serverless environments, add file logging transports
if (!isVercel) {
  try {
    transports.push(
      new winston.transports.File({
        filename: path.join(LOGS_DIR, 'error.log'),
        level: 'error',
        maxsize: 5242880, // 5MB
        maxFiles: 5
      }),
      new winston.transports.File({
        filename: path.join(LOGS_DIR, 'combined.log'),
        maxsize: 5242880, // 5MB
        maxFiles: 5
      })
    );
  } catch (e) {
    // Ignore file transport setup error
  }
}

const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    customFormat
  ),
  transports
});

module.exports = logger;
