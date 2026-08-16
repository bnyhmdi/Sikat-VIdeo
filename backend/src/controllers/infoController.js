/**
 * SikatVideo - Media Info Controller
 */

const ytDlpService = require('../services/ytDlpService');
const { formatSuccessResponse, formatErrorResponse } = require('../utils/helpers');
const { ERROR_CODES } = require('../utils/constants');
const logger = require('../utils/logger');

async function getMediaInfo(req, res, next) {
  try {
    const url = req.cleanedUrl;
    const platform = req.detectedPlatform;

    logger.info(`Incoming info request for [${platform.name}]: ${url}`);

    const metadata = await ytDlpService.getMediaInfo(url, platform.id);

    return res.status(200).json(
      formatSuccessResponse(metadata, 'Informasi media berhasil dimuat.')
    );
  } catch (err) {
    logger.error('Error in infoController:', err);
    return res.status(400).json(
      formatErrorResponse(
        ERROR_CODES.PLATFORM_ERROR,
        err.message || 'Gagal mengekstrak metadata dari video ini.'
      )
    );
  }
}

module.exports = {
  getMediaInfo
};
