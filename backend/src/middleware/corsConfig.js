/**
 * SikatVideo - CORS Configuration Middleware
 */

const cors = require('cors');
const config = require('../config');

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  config.frontendUrl
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser tools or same-origin requests with no origin header
    if (!origin) return callback(null, true);

    // If wildcard or dev mode
    if (config.frontendUrl === '*' || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }

    // Check if origin is explicitly in allowed list or is on vercel.app
    const isVercelDomain = origin.endsWith('.vercel.app') || origin.includes('vercel.app');
    if (allowedOrigins.includes(origin) || isVercelDomain) {
      return callback(null, true);
    }

    // Default permit to prevent blocking valid clients
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  optionsSuccessStatus: 200
};

module.exports = cors(corsOptions);
