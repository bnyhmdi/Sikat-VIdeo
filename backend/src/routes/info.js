/**
 * SikatVideo - Media Info Routes
 * POST /api/info
 */

const express = require('express');
const router = express.Router();
const infoController = require('../controllers/infoController');
const validateUrl = require('../middleware/validateUrl');
const { infoLimiter } = require('../middleware/rateLimiter');

router.post('/', infoLimiter, validateUrl, infoController.getMediaInfo);

module.exports = router;
