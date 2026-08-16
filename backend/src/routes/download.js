/**
 * SikatVideo - Download Routes
 * POST /api/download
 * POST /api/download/start
 * GET  /api/download/progress/:id
 * GET  /api/download/file/:id
 * POST /api/download/photos-zip
 */

const express = require('express');
const router = express.Router();
const downloadController = require('../controllers/downloadController');
const validateUrl = require('../middleware/validateUrl');
const { downloadLimiter } = require('../middleware/rateLimiter');

// Start background download with SSE tracking
router.post('/start', downloadLimiter, validateUrl, downloadController.startDownloadSession);

// SSE Progress stream
router.get('/progress/:id', downloadController.streamDownloadProgress);

// Download completed binary file
router.get('/file/:id', downloadController.getDownloadFile);

// Direct download stream
router.post('/', downloadLimiter, validateUrl, downloadController.directDownload);

// Download multiple photos as zip
router.post('/photos-zip', downloadLimiter, downloadController.downloadPhotosZip);

module.exports = router;
