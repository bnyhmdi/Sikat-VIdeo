/**
 * SikatVideo - Main API Router Aggregator
 */

const express = require('express');
const router = express.Router();

const infoRoutes = require('./info');
const downloadRoutes = require('./download');
const platformsRoutes = require('./platforms');

// Mount sub-routes
router.use('/info', infoRoutes);
router.use('/download', downloadRoutes);
router.use('/platforms', platformsRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    service: 'SikatVideo Backend API',
    engine: 'yt-dlp'
  });
});

module.exports = router;
