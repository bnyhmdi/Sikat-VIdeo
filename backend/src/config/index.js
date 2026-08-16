/**
 * SikatVideo - Environment & System Configuration
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const ROOT_DIR = path.resolve(__dirname, '..', '..');

const os = require('os');

const isVercel = Boolean(process.env.VERCEL);
const defaultDownloadDir = isVercel ? path.join(os.tmpdir(), 'sikat_downloads') : path.resolve(ROOT_DIR, 'downloads');
const defaultLogDir = isVercel ? path.join(os.tmpdir(), 'sikat_logs') : path.resolve(ROOT_DIR, 'logs');

const config = {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || '*',

  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60000,
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 60,
    infoMax: parseInt(process.env.INFO_RATE_LIMIT_MAX, 10) || 30,
    downloadMax: parseInt(process.env.DOWNLOAD_RATE_LIMIT_MAX, 10) || 15
  },

  // File Storage Paths
  paths: {
    root: ROOT_DIR,
    downloads: path.resolve(process.env.DOWNLOAD_PATH || defaultDownloadDir),
    logs: path.resolve(process.env.LOG_PATH || defaultLogDir),
    bin: path.resolve(ROOT_DIR, 'bin')
  },

  // File Limits & Cleanup
  file: {
    maxSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 2147483648, // 2GB
    tempCleanupIntervalSec: parseInt(process.env.TEMP_CLEANUP_INTERVAL, 10) || 3600, // 1 hour
    tempFileMaxAgeSec: parseInt(process.env.TEMP_FILE_MAX_AGE_SEC, 10) || 3600 // 1 hour
  },

  // Binary Executables
  binaries: {
    ytdlp: process.env.YTDLP_PATH || null,
    ffmpeg: process.env.FFMPEG_PATH || null
  },

  // Platform Cookies
  cookies: {
    instagram: process.env.INSTAGRAM_COOKIES || null,
    facebook: process.env.FACEBOOK_COOKIES || null,
    tiktok: process.env.TIKTOK_COOKIES || null
  }
};

module.exports = config;
