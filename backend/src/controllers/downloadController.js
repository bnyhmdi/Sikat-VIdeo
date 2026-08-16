/**
 * SikatVideo - Download Controller (Direct Streaming & SSE Progress)
 */

const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const ytDlpService = require('../services/ytDlpService');
const fileService = require('../services/fileService');
const { formatSuccessResponse, formatErrorResponse, sanitizeCleanFilename, formatContentDisposition } = require('../utils/helpers');
const { ERROR_CODES } = require('../utils/constants');
const logger = require('../utils/logger');

// Active download sessions map for SSE progress tracking
const activeDownloads = new Map();

/**
 * Start background download session and return downloadId for SSE progress monitoring
 */
async function startDownloadSession(req, res) {
  try {
    const { url, type = 'mp4', quality = '1080p', formatId = null, mediaUrl = null, imageUrls = null, filename = null, title = '', author = '', coverUrl = '' } = req.body;
    const platform = req.detectedPlatform;
    const downloadId = uuidv4();

    // Initial state
    const session = {
      id: downloadId,
      url,
      platform: platform.id,
      platformName: platform.name,
      title: title || `${platform.name} Media`,
      author,
      coverUrl,
      type,
      quality,
      formatId,
      percent: 0,
      speed: '0MB/s',
      eta: '--:--',
      status: 'pending',
      error: null,
      filePath: null,
      fileName: null,
      fileSize: 0,
      clients: new Set(),
      createdAt: Date.now()
    };

    activeDownloads.set(downloadId, session);

    // Run download in background asynchronously
    (async () => {
      try {
        session.status = 'downloading';
        const result = await ytDlpService.downloadMedia({
          url,
          platformKey: platform.id,
          type,
          quality,
          formatId,
          mediaUrl,
          imageUrls,
          customFilename: filename || title,
          onProgress: (progressData) => {
            session.percent = progressData.percent;
            session.speed = progressData.speed;
            session.eta = progressData.eta;
            session.status = progressData.status;

            // Broadcast SSE event to all connected listeners
            const payload = JSON.stringify({
              type: 'progress',
              downloadId,
              percent: progressData.percent,
              speed: progressData.speed,
              eta: progressData.eta,
              status: progressData.status
            });

            session.clients.forEach((clientRes) => {
              clientRes.write(`data: ${payload}\n\n`);
            });
          }
        });

        session.status = 'completed';
        session.percent = 100;
        session.filePath = result.fullPath;
        session.fileName = result.filename;
        session.fileSize = result.size;

        // Broadcast complete event
        const completePayload = JSON.stringify({
          type: 'complete',
          downloadId,
          percent: 100,
          status: 'completed',
          downloadUrl: `/api/download/file/${downloadId}`,
          fileName: result.filename,
          size: result.size
        });

        session.clients.forEach((clientRes) => {
          clientRes.write(`data: ${completePayload}\n\n`);
          clientRes.end();
        });
      } catch (err) {
        logger.error(`Download session ${downloadId} failed:`, err);
        session.status = 'failed';
        session.error = err.message;

        const errorPayload = JSON.stringify({
          type: 'error',
          downloadId,
          status: 'failed',
          message: err.message || 'Gagal memproses unduhan.'
        });

        session.clients.forEach((clientRes) => {
          clientRes.write(`data: ${errorPayload}\n\n`);
          clientRes.end();
        });
      }
    })();

    return res.status(200).json(
      formatSuccessResponse({
        downloadId,
        status: 'processing',
        progressUrl: `/api/download/progress/${downloadId}`,
        fileUrl: `/api/download/file/${downloadId}`
      }, 'Proses download dimulai.')
    );
  } catch (err) {
    logger.error('Error starting download session:', err);
    return res.status(500).json(
      formatErrorResponse(ERROR_CODES.DOWNLOAD_FAILED, err.message)
    );
  }
}

/**
 * Server-Sent Events (SSE) progress streaming endpoint
 */
function streamDownloadProgress(req, res) {
  const { id } = req.params;
  const session = activeDownloads.get(id);

  if (!session) {
    return res.status(404).json(
      formatErrorResponse(ERROR_CODES.FILE_NOT_FOUND, 'Sesi download tidak ditemukan atau telah berakhir.')
    );
  }

  // Set SSE Headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  // Send initial state
  res.write(`data: ${JSON.stringify({
    type: 'init',
    downloadId: session.id,
    percent: session.percent,
    speed: session.speed,
    eta: session.eta,
    status: session.status
  })}\n\n`);

  if (session.status === 'completed') {
    res.write(`data: ${JSON.stringify({
      type: 'complete',
      downloadId: session.id,
      percent: 100,
      status: 'completed',
      downloadUrl: `/api/download/file/${session.id}`
    })}\n\n`);
    return res.end();
  }

  if (session.status === 'failed') {
    res.write(`data: ${JSON.stringify({
      type: 'error',
      downloadId: session.id,
      status: 'failed',
      message: session.error
    })}\n\n`);
    return res.end();
  }

  session.clients.add(res);

  req.on('close', () => {
    session.clients.delete(res);
  });
}

/**
 * Serve ready file binary for download
 */
function getDownloadFile(req, res) {
  const { id } = req.params;
  const session = activeDownloads.get(id);

  let targetPath = null;
  let downloadFilename = null;

  if (session && session.filePath && fs.existsSync(session.filePath)) {
    targetPath = session.filePath;
    downloadFilename = session.fileName;
  } else {
    // Check if filename parameter is direct file name
    const directFile = fileService.getFilePath(id);
    if (directFile) {
      targetPath = directFile;
      downloadFilename = path.basename(directFile);
    }
  }

  if (!targetPath || !fs.existsSync(targetPath)) {
    return res.status(404).json(
      formatErrorResponse(ERROR_CODES.FILE_NOT_FOUND, 'File unduhan sudah kadaluarsa atau tidak ditemukan.')
    );
  }

  const safeAscii = sanitizeCleanFilename(downloadFilename || 'SikatVideo_media.mp4');
  res.setHeader('Content-Disposition', formatContentDisposition(safeAscii));
  res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
  res.download(targetPath, safeAscii, (err) => {
    if (err && !res.headersSent) {
      logger.error('Error sending file via res.download:', err);
    }
  });
}

/**
 * Direct Synchronous Download Endpoint (Stream binary directly)
 */
async function directDownload(req, res) {
  try {
    const { url, type = 'mp4', quality = '1080p', formatId = null, mediaUrl = null, imageUrls = null, filename = null } = req.body;
    const platform = req.detectedPlatform;

    logger.info(`Direct download request for [${platform.name}]: ${url}`);

    const result = await ytDlpService.downloadMedia({
      url,
      platformKey: platform.id,
      type,
      quality,
      formatId,
      mediaUrl,
      imageUrls,
      customFilename: filename
    });

    if (!fs.existsSync(result.fullPath)) {
      return res.status(500).json(
        formatErrorResponse(ERROR_CODES.DOWNLOAD_FAILED, 'File hasil download tidak ditemukan.')
      );
    }

    const safeAscii = sanitizeCleanFilename(result.filename || 'SikatVideo_media.mp4');
    res.setHeader('Content-Disposition', formatContentDisposition(safeAscii));
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    res.download(result.fullPath, safeAscii, (err) => {
      if (err && !res.headersSent) {
        logger.error('Error in directDownload res.download:', err);
      }
    });
  } catch (err) {
    logger.error('Error during direct download:', err);
    return res.status(500).json(
      formatErrorResponse(ERROR_CODES.DOWNLOAD_FAILED, err.message || 'Gagal mengunduh file.')
    );
  }
}

/**
 * Handle multiple images / photo gallery zip download
 */
async function downloadPhotosZip(req, res) {
  try {
    const { imageUrls, filename = 'photos' } = req.body;

    if (!imageUrls || !Array.isArray(imageUrls) || imageUrls.length === 0) {
      return res.status(400).json(
        formatErrorResponse(ERROR_CODES.INVALID_URL, 'Daftar URL gambar tidak boleh kosong.')
      );
    }

    logger.info(`Zipping ${imageUrls.length} images for download...`);
    const zipResult = await fileService.zipImages(imageUrls, filename);

    res.setHeader('Content-Disposition', formatContentDisposition(zipResult.filename));
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');

    const fileStream = fs.createReadStream(zipResult.fullPath);
    fileStream.pipe(res);
  } catch (err) {
    logger.error('Error zipping photos:', err);
    return res.status(500).json(
      formatErrorResponse(ERROR_CODES.DOWNLOAD_FAILED, 'Gagal membuat file ZIP foto.')
    );
  }
}

module.exports = {
  startDownloadSession,
  streamDownloadProgress,
  getDownloadFile,
  directDownload,
  downloadPhotosZip
};
