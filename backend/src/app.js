/**
 * SikatVideo - Express App Setup & Middleware Registration
 * Built for Vercel Serverless & Node.js Production
 */

const express = require('express');
const compression = require('compression');
const corsMiddleware = require('./middleware/corsConfig');
const securityMiddleware = require('./middleware/security');
const { globalLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const routes = require('./routes');
const logger = require('./utils/logger');
const { formatErrorResponse } = require('./utils/helpers');

const app = express();

// Trust reverse proxy if behind nginx/cloudflare
app.set('trust proxy', 1);

// Security & Header Protection
app.use(securityMiddleware);

// CORS for Frontend React Client
app.use(corsMiddleware);

// HTTP Compression
app.use(compression());

// Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Global Rate Limiting
app.use('/api/', globalLimiter);

// Request Logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`[${req.method}] ${req.originalUrl} - ${res.statusCode} (${duration}ms) - IP: ${req.ip}`);
  });
  next();
});

// Root Welcome & Health
app.get('/', (req, res) => {
  res.status(200).json({
    name: 'SikatVideo API',
    version: '1.0.0',
    description: 'Downloader Multi-Platform Tanpa Watermark (TikTok, IG, YT, FB, Pinterest, Twitter/X, Threads)',
    health: '/api/health',
    endpoints: {
      info: 'POST /api/info',
      download: 'POST /api/download',
      downloadStart: 'POST /api/download/start',
      downloadProgress: 'GET /api/download/progress/:id',
      downloadFile: 'GET /api/download/file/:id',
      history: 'GET /api/history',
      platforms: 'GET /api/platforms'
    }
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Mount Main API Router on /api and root fallback
app.use('/api', routes);
app.use('/', routes);

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json(
    formatErrorResponse('NOT_FOUND', `Endpoint [${req.method} ${req.originalUrl}] tidak ditemukan.`)
  );
});

// Global Error Handler
app.use(errorHandler);

module.exports = app;
