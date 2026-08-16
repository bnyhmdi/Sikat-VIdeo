/**
 * SikatVideo - File Management & Archiver Service
 */

const fs = require('fs');
const path = require('path');
const cron = require('node-cron');
const archiver = require('archiver');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');
const logger = require('../utils/logger');
const { sanitizeCleanFilename, generateUniqueCode, generateSikatFilename } = require('../utils/helpers');

class FileService {
  constructor() {
    this.ensureDirectories();
    this.startAutoCleanupJob();
  }

  ensureDirectories() {
    if (!fs.existsSync(config.paths.downloads)) {
      fs.mkdirSync(config.paths.downloads, { recursive: true });
    }
  }

  generateTempFilePath(customNameOrPrefix = 'SikatVideo_Media', ext = 'mp4') {
    this.ensureDirectories();
    const cleanExt = ext.replace(/^\./, '');
    let filename;
    if (customNameOrPrefix && customNameOrPrefix.startsWith('SikatVideo_')) {
      filename = customNameOrPrefix.endsWith(`.${cleanExt}`) ? customNameOrPrefix : `${customNameOrPrefix}.${cleanExt}`;
    } else {
      const code = generateUniqueCode(6);
      const safePrefix = (customNameOrPrefix || 'Media').replace(/[^a-zA-Z0-9_\-]/g, '_');
      filename = `SikatVideo_${safePrefix}_${code}.${cleanExt}`;
    }
    const fullPath = path.join(config.paths.downloads, filename);
    return { filename, fullPath };
  }

  getFilePath(filename) {
    if (!filename) return null;
    const safeName = path.basename(filename);
    const targetPath = path.join(config.paths.downloads, safeName);
    return fs.existsSync(targetPath) ? targetPath : null;
  }

  async zipImages(imageUrls, customName = 'Galeri_Foto') {
    this.ensureDirectories();
    const { generateSikatFilename } = require('../utils/helpers');
    
    // Generate clean brand filename e.g. SikatVideo_Instagram_GaleriLengkap_7x8k2.zip
    const cleanBase = typeof customName === 'string' ? customName.replace(/\.zip$/i, '') : 'Galeri_Foto';
    const sikatName = generateSikatFilename({
      title: cleanBase,
      type: 'zip',
      ext: 'zip'
    });

    const { filename: zipName, fullPath: zipPath } = this.generateTempFilePath(sikatName, 'zip');
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    return new Promise(async (resolve, reject) => {
      output.on('close', () => {
        logger.info(`📦 Created valid ZIP archive: ${zipName} (${archive.pointer()} total bytes)`);
        resolve({ filename: zipName, fullPath: zipPath, size: archive.pointer() });
      });

      archive.on('error', (err) => {
        logger.error('Archiver error:', err);
        reject(err);
      });

      archive.pipe(output);

      const https = require('https');
      const http = require('http');

      const validUrls = imageUrls.map(u => typeof u === 'string' ? u : (u?.url || '')).filter(Boolean);

      for (let i = 0; i < validUrls.length; i++) {
        const imgUrl = validUrls[i];
        let ext = '.jpg';
        try {
          const parsedPath = new URL(imgUrl).pathname;
          const matchExt = path.extname(parsedPath);
          if (matchExt && matchExt.length <= 5 && !matchExt.includes('/')) {
            ext = matchExt;
          }
        } catch (_) {}

        const entryName = `foto_${(i + 1).toString().padStart(2, '0')}${ext}`;

        try {
          const imageBuffer = await new Promise((res, rej) => {
            function fetchImg(targetUrl, redirects = 5) {
              if (redirects <= 0) return rej(new Error('Terlalu banyak redirect saat mengunduh gambar.'));
              
              let parsed;
              try {
                parsed = new URL(targetUrl);
              } catch (e) {
                return rej(e);
              }

              const client = targetUrl.startsWith('https') ? https : http;
              const req = client.get(targetUrl, {
                headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                  'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
                  'Accept-Language': 'en-US,en;q=0.9',
                  'Sec-Fetch-Dest': 'image',
                  'Sec-Fetch-Mode': 'no-cors',
                  'Sec-Fetch-Site': 'cross-site'
                },
                timeout: 15000
              }, (response) => {
                if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
                  let nextUrl = response.headers.location;
                  if (!nextUrl.startsWith('http')) nextUrl = new URL(nextUrl, targetUrl).toString();
                  return fetchImg(nextUrl, redirects - 1);
                }

                if (response.statusCode !== 200) {
                  return rej(new Error(`Server gambar merespon HTTP ${response.statusCode}`));
                }

                const chunks = [];
                response.on('data', (c) => chunks.push(c));
                response.on('end', () => res(Buffer.concat(chunks)));
              });

              req.on('error', rej);
              req.on('timeout', () => {
                req.destroy();
                rej(new Error('Timeout saat mengunduh gambar individual.'));
              });
            }

            fetchImg(imgUrl);
          });

          if (imageBuffer && imageBuffer.length > 0) {
            archive.append(imageBuffer, { name: entryName });
          }
        } catch (fetchErr) {
          logger.warn(`Failed to fetch image #${i + 1} (${imgUrl.substring(0, 60)}...) for zip:`, fetchErr.message);
        }
      }

      archive.finalize();
    });
  }

  deleteFile(filePath) {
    try {
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        logger.debug(`Deleted temp file: ${filePath}`);
        return true;
      }
    } catch (err) {
      logger.warn(`Failed to delete temp file ${filePath}:`, err.message);
    }
    return false;
  }

  startAutoCleanupJob() {
    // Run every hour
    cron.schedule('0 * * * *', () => {
      logger.info('🧹 [SikatVideo] Running scheduled temp files cleanup...');
      try {
        if (!fs.existsSync(config.paths.downloads)) return;

        const files = fs.readdirSync(config.paths.downloads);
        const now = Date.now();
        const maxAgeMs = config.file.tempFileMaxAgeSec * 1000;
        let cleanedCount = 0;

        files.forEach((file) => {
          if (file === '.gitkeep') return;
          const filePath = path.join(config.paths.downloads, file);
          try {
            const stats = fs.statSync(filePath);
            if (now - stats.mtimeMs > maxAgeMs) {
              fs.unlinkSync(filePath);
              cleanedCount++;
            }
          } catch (e) {
            // Ignore single file stat error
          }
        });

        if (cleanedCount > 0) {
          logger.info(`✨ [SikatVideo] Cleaned up ${cleanedCount} expired temp files.`);
        }
      } catch (err) {
        logger.error('Error during temp file cleanup job:', err);
      }
    });
  }
}

module.exports = new FileService();
