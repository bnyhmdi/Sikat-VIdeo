/**
 * SikatVideo - Platforms Route
 * GET /api/platforms
 */

const express = require('express');
const router = express.Router();
const { PLATFORMS } = require('../config/platforms');
const { formatSuccessResponse } = require('../utils/helpers');

router.get('/', (req, res) => {
  const platformList = Object.values(PLATFORMS).map((p) => ({
    id: p.id,
    name: p.name,
    icon: p.icon,
    color: p.color,
    bgCard: p.bgCard,
    accentColor: p.accentColor,
    badge: p.badge,
    badgeBg: p.badgeBg,
    description: p.description,
    supported: p.supported,
    supportedLabels: p.supportedLabels
  }));

  return res.status(200).json(
    formatSuccessResponse(platformList, 'Daftar platform yang didukung berhasil dimuat.')
  );
});

module.exports = router;
