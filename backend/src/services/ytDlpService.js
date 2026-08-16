/**
 * SikatVideo - Core yt-dlp Engine Service Wrapper
 */

const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const config = require('../config');
const { PLATFORMS } = require('../config/platforms');
const logger = require('../utils/logger');
const fileService = require('./fileService');
const platformService = require('./platformService');
const { sanitizeCleanFilename } = require('../utils/helpers');

const os = require('os');

class YtDlpService {
  constructor() {
    this.binPath = this.resolveYtDlpBinary();
    this.ffmpegPath = this.resolveFfmpegBinary();
    logger.info(`⚡ [YtDlpService] Engine initialized with binary: ${this.binPath}`);
    if (this.ffmpegPath) {
      logger.info(`⚡ [YtDlpService] FFmpeg binary resolved: ${this.ffmpegPath}`);
    }
  }

  resolveYtDlpBinary() {
    if (config.binaries.ytdlp && fs.existsSync(config.binaries.ytdlp)) {
      return config.binaries.ytdlp;
    }

    const isWin = process.platform === 'win32';
    const binName = isWin ? 'yt-dlp.exe' : 'yt-dlp';
    const localBinPath = path.join(config.paths.bin, binName);
    const tmpBinPath = path.join(os.tmpdir(), binName);

    if (fs.existsSync(localBinPath)) {
      return localBinPath;
    }

    if (fs.existsSync(tmpBinPath)) {
      return tmpBinPath;
    }

    try {
      execSync(isWin ? 'where yt-dlp' : 'which yt-dlp', { stdio: 'ignore' });
      return 'yt-dlp';
    } catch (e) {}

    return localBinPath;
  }

  async ensureBinaryAvailable() {
    const isWin = process.platform === 'win32';
    const isDarwin = process.platform === 'darwin';
    const arch = process.arch;

    const binName = isWin ? 'yt-dlp.exe' : 'yt-dlp';
    const candidatePath1 = path.join(config.paths.bin, binName);
    const candidatePath2 = path.join(os.tmpdir(), binName);

    // Helper to check if file exists and has valid binary size (>= 10MB)
    const isValidBinary = (p) => {
      try {
        if (!fs.existsSync(p)) return false;
        const stats = fs.statSync(p);
        return stats.size >= 10 * 1024 * 1024; // Standalone binary is ~15MB - 40MB
      } catch (e) {
        return false;
      }
    };

    // 1. If this.binPath is valid binary
    if (this.binPath && this.binPath !== 'yt-dlp' && isValidBinary(this.binPath)) {
      if (!isWin) {
        try { fs.chmodSync(this.binPath, 0o755); } catch (e) {}
      }
      return this.binPath;
    }

    // 2. Check candidate paths
    if (isValidBinary(candidatePath1)) {
      if (!isWin) {
        try { fs.chmodSync(candidatePath1, 0o755); } catch (e) {}
      }
      this.binPath = candidatePath1;
      return candidatePath1;
    }

    if (isValidBinary(candidatePath2)) {
      if (!isWin) {
        try { fs.chmodSync(candidatePath2, 0o755); } catch (e) {}
      }
      this.binPath = candidatePath2;
      return candidatePath2;
    }

    // 3. Download standalone ELF / PE / Mach-O binary (Zero python dependencies!)
    const downloadDest = path.join(os.tmpdir(), binName);
    const tempDest = `${downloadDest}.tmp_${Date.now()}`;
    
    let downloadUrl = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux';
    if (isWin) {
      downloadUrl = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe';
    } else if (isDarwin) {
      downloadUrl = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos';
    } else if (arch === 'arm64' || arch === 'aarch64') {
      downloadUrl = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux_aarch64';
    }

    logger.info(`⚡ [YtDlpService] Downloading standalone native yt-dlp binary from ${downloadUrl}...`);

    await new Promise((resolve, reject) => {
      const getWithRedirect = (url) => {
        https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) SikatVideo/1.0' } }, (res) => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            return getWithRedirect(res.headers.location);
          }
          if (res.statusCode !== 200) {
            return reject(new Error(`Failed to download yt-dlp binary: HTTP ${res.statusCode}`));
          }
          const file = fs.createWriteStream(tempDest);
          res.pipe(file);
          file.on('finish', () => {
            file.close(() => {
              try {
                if (!isWin) {
                  fs.chmodSync(tempDest, 0o755);
                }
                // Atomic rename to final binary path
                fs.renameSync(tempDest, downloadDest);
                if (!isWin) {
                  fs.chmodSync(downloadDest, 0o755);
                }
                resolve();
              } catch (err) {
                reject(err);
              }
            });
          });
        }).on('error', (err) => {
          try { fs.unlinkSync(tempDest); } catch(e) {}
          reject(err);
        });
      };
      getWithRedirect(downloadUrl);
    });

    this.binPath = downloadDest;
    logger.info(`✅ [YtDlpService] Standalone native yt-dlp binary verified and ready at ${downloadDest}`);
    return downloadDest;
  }

  resolveFfmpegBinary() {
    if (config.binaries.ffmpeg && fs.existsSync(config.binaries.ffmpeg)) {
      return config.binaries.ffmpeg;
    }

    try {
      const ffmpegStatic = require('ffmpeg-static');
      if (ffmpegStatic && fs.existsSync(ffmpegStatic)) {
        if (process.platform !== 'win32') {
          try { fs.chmodSync(ffmpegStatic, 0o755); } catch (e) {}
        }
        return ffmpegStatic;
      }
    } catch (e) {}

    const isWin = process.platform === 'win32';
    const binName = isWin ? 'ffmpeg.exe' : 'ffmpeg';
    const localFfmpegPath = path.join(config.paths.bin, binName);

    if (fs.existsSync(localFfmpegPath)) {
      return localFfmpegPath;
    }

    try {
      execSync(isWin ? 'where ffmpeg' : 'which ffmpeg', { stdio: 'ignore' });
      return 'ffmpeg';
    } catch (e) {}

    return null;
  }

  resolveCookieArgs(platformKey = null) {
    // Skip cookies on YouTube to prevent SABR-only streaming format blocks on outdated cookies
    if (platformKey === 'youtube') {
      return [];
    }

    // 1. Check for Environment Variable cookies (Vercel Serverless / Cloud Hosting)
    const envCookies = process.env.COOKIES_DATA || process.env.INSTAGRAM_COOKIES || process.env.COOKIES_TXT;
    if (envCookies && envCookies.trim()) {
      try {
        const envCookiePath = path.join(os.tmpdir(), 'cookies.txt');
        fs.writeFileSync(envCookiePath, envCookies.trim());
        logger.info(`🍪 Using cookies from environment variable at ${envCookiePath}`);
        return ['--cookies', envCookiePath];
      } catch (e) {
        logger.warn('Failed to write cookies from env:', e.message);
      }
    }

    // 2. Check candidate local file paths
    const candidatePaths = [
      path.join(process.cwd(), 'cookies.txt'),
      path.join(__dirname, '../../cookies.txt'),
      path.join(__dirname, '../../bin/cookies.txt'),
      path.join(os.tmpdir(), 'cookies.txt')
    ];
    for (const cp of candidatePaths) {
      if (fs.existsSync(cp)) {
        logger.info(`🍪 Using cookies file: ${cp}`);
        return ['--cookies', cp];
      }
    }
    return [];
  }

  /**
   * Helper to download direct CDN media file with real-time progress
   */
  async downloadDirectStream(streamUrl, targetFilePath, onProgress) {
    return new Promise((resolve, reject) => {
      function getWithRedirect(currentUrl, maxRedirects = 5) {
        if (maxRedirects <= 0) return reject(new Error('Terlalu banyak redirect.'));

        let referer = 'https://twitter.com/';
        if (currentUrl.includes('tiktok')) {
          referer = 'https://www.tiktok.com/';
        } else if (currentUrl.includes('pinterest') || currentUrl.includes('pinimg')) {
          referer = 'https://www.pinterest.com/';
        } else if (currentUrl.includes('twimg') || currentUrl.includes('twitter') || currentUrl.includes('x.com') || currentUrl.includes('t.co')) {
          referer = 'https://twitter.com/';
        } else if (currentUrl.includes('fbcdn') || currentUrl.includes('facebook') || currentUrl.includes('instagram') || currentUrl.includes('threads') || currentUrl.includes('cdninstagram')) {
          referer = 'https://www.threads.net/';
        }

        const client = currentUrl.startsWith('https') ? https : http;
        client.get(currentUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Referer': referer
          }
        }, (response) => {
          if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
            let nextUrl = response.headers.location;
            if (!nextUrl.startsWith('http')) {
              nextUrl = new URL(nextUrl, currentUrl).toString();
            }
            return getWithRedirect(nextUrl, maxRedirects - 1);
          }

          if (response.statusCode !== 200) {
            return reject(new Error(`Gagal mengunduh stream: HTTP ${response.statusCode}`));
          }

          const fileStream = fs.createWriteStream(targetFilePath);
          const totalBytes = parseInt(response.headers['content-length'] || '0', 10);
          let downloadedBytes = 0;
          let lastTime = Date.now();
          let lastBytes = 0;

          response.on('data', (chunk) => {
            fileStream.write(chunk);
            downloadedBytes += chunk.length;

            const now = Date.now();
            if (now - lastTime > 300 && totalBytes > 0) {
              const speedBps = (downloadedBytes - lastBytes) / ((now - lastTime) / 1000);
              const speedMb = (speedBps / 1024 / 1024).toFixed(1) + 'MB/s';
              const percent = Math.min(99, Math.round((downloadedBytes / totalBytes) * 100));
              const remainingBytes = totalBytes - downloadedBytes;
              const etaSec = speedBps > 0 ? Math.round(remainingBytes / speedBps) : 0;
              const eta = `${Math.floor(etaSec / 60)}:${(etaSec % 60).toString().padStart(2, '0')}`;

              if (onProgress) {
                onProgress({
                  percent,
                  total: (totalBytes / 1024 / 1024).toFixed(1) + 'MB',
                  speed: speedMb,
                  eta,
                  status: 'downloading'
                });
              }

              lastTime = now;
              lastBytes = downloadedBytes;
            }
          });

          response.on('end', () => {
            fileStream.end(() => {
              if (onProgress) {
                onProgress({
                  percent: 100,
                  speed: '0MB/s',
                  eta: '00:00',
                  status: 'completed'
                });
              }
              resolve();
            });
          });

          response.on('error', (err) => {
            fileStream.close();
            fs.unlink(targetFilePath, () => {});
            reject(err);
          });
        }).on('error', (err) => {
          fs.unlink(targetFilePath, () => {});
          reject(err);
        });
      }

      getWithRedirect(streamUrl);
    });
  }

  /**
   * Fetch raw metadata JSON from URL (with TikTok Direct API priority)
   */
  async getMediaInfo(url, platformKey = null) {
    // 1. TikTok Priority Extractor
    if (platformKey === 'tiktok' || url.includes('tiktok.com')) {
      try {
        logger.info(`⚡ [YtDlpService] Extracting TikTok via Direct No-WM API...`);
        const ttData = await platformService.fetchTikTokDirect(url);
        return ttData;
      } catch (ttErr) {
        logger.warn('TikTok direct API failed, falling back to yt-dlp:', ttErr.message);
      }
    }

    // 2. Pinterest Direct Extractor (Ultra HD Images & Videos)
    if (platformKey === 'pinterest' || url.includes('pinterest.com') || url.includes('pin.it')) {
      try {
        logger.info(`⚡ [YtDlpService] Extracting Pinterest Pin via Direct Engine...`);
        const pinData = await platformService.fetchPinterestDirect(url);
        return pinData;
      } catch (pinErr) {
        logger.debug('Pinterest direct engine fallback to yt-dlp:', pinErr.message);
      }
    }

    // 3. Facebook Direct Extractor (Reels & Watch Video HD)
    if (platformKey === 'facebook' || url.includes('facebook.com') || url.includes('fb.watch')) {
      try {
        logger.info(`⚡ [YtDlpService] Extracting Facebook Reel via Direct Engine...`);
        const fbData = await platformService.fetchFacebookDirect(url);
        return fbData;
      } catch (fbErr) {
        logger.debug('Facebook direct engine fallback to yt-dlp:', fbErr.message);
      }
    }

    // 4. Threads Direct Extractor (Videos & Photos HD)
    if (platformKey === 'threads' || url.includes('threads.net') || url.includes('threads.com')) {
      try {
        logger.info(`⚡ [YtDlpService] Extracting Threads Post via Direct Engine...`);
        const threadsData = await platformService.fetchThreadsDirect(url);
        return threadsData;
      } catch (threadsErr) {
        logger.warn('Threads direct engine failed, falling back to yt-dlp:', threadsErr.message);
      }
    }

    // 5. Twitter / X Direct Extractor (Photos HD & Videos MP4)
    if (platformKey === 'twitter' || url.includes('twitter.com') || url.includes('x.com')) {
      try {
        logger.info(`⚡ [YtDlpService] Extracting Twitter/X Post via Direct Engine...`);
        const twData = await platformService.fetchTwitterDirect(url);
        return twData;
      } catch (twErr) {
        logger.warn('Twitter direct engine failed, falling back to yt-dlp:', twErr.message);
      }
    }

    // 6. Standard yt-dlp extractor for other platforms
    const platform = PLATFORMS[platformKey] || {};
    const baseArgs = [
      '--dump-single-json',
      '--no-download',
      '--ignore-no-formats-error',
      '--no-warnings',
      '--no-check-certificates',
      '--no-playlist',
      '--js-runtimes', 'node'
    ];

    // Check for optional cookies.txt in backend folder
    const cookieArgs = this.resolveCookieArgs(platformKey);
    if (cookieArgs.length > 0) {
      baseArgs.push(...cookieArgs);
    }

    if (platform.ytdlpArgs) {
      baseArgs.push(...platform.ytdlpArgs);
    }

    baseArgs.push(url);

    const binary = await this.ensureBinaryAvailable();

    return new Promise((resolve, reject) => {
      logger.info(`🔍 Fetching metadata with yt-dlp: ${url}`);
      const proc = spawn(binary, baseArgs, { windowsHide: true });

      let stdoutData = '';
      let stderrData = '';

      proc.stdout.on('data', (chunk) => stdoutData += chunk.toString());
      proc.stderr.on('data', (chunk) => stderrData += chunk.toString());

      proc.on('close', (code) => {
        if (stdoutData.trim()) {
          try {
            const parsed = JSON.parse(stdoutData);
            const normalized = platformService.normalizeMetadata(parsed, platformKey, url);
            logger.info(`✅ Successfully parsed metadata: "${normalized.title}" (${normalized.platform})`);
            return resolve(normalized);
          } catch (jsonErr) {
            if (code === 0) {
              logger.error('Failed to parse yt-dlp JSON response:', jsonErr);
              return reject(new Error('Format metadata media tidak dapat dibaca.'));
            }
          }
        }

        logger.error(`yt-dlp process exited with code ${code}: ${stderrData}`);
        if (stderrData.includes('Cannot parse data') || (stderrData.includes('facebook') && (stderrData.includes('parse') || stderrData.includes('login')))) {
          return reject(new Error('Facebook membatasi akses Reel/Video ini untuk publik tanpa login. Pastikan video/reel bersifat publik terbuka atau letakkan cookies.txt di folder backend.'));
        }
        if (stderrData.includes('empty media response') || stderrData.includes('login-in') || stderrData.includes('cookies')) {
          return reject(new Error('Instagram membatasi akses post/reel ini untuk publik tanpa login. Pastikan post bersifat publik atau masukkan cookies.txt ke folder backend.'));
        }
        if (stderrData.includes('Private video') || stderrData.includes('login')) {
          return reject(new Error('Video ini bersifat privat atau membutuhkan login platform.'));
        }
        if (stderrData.includes('Video unavailable') || stderrData.includes('404')) {
          return reject(new Error('Video tidak ditemukan atau telah dihapus oleh pemiliknya.'));
        }
        return reject(new Error(stderrData.trim() || 'Gagal mengekstrak informasi media dari link ini.'));
      });

      proc.on('error', (err) => {
        logger.error('Failed to execute yt-dlp process:', err);
        reject(new Error(`Gagal menjalankan engine yt-dlp: ${err.message}`));
      });
    });
  }

  /**
   * Execute actual download and conversion with real-time progress callbacks
   */
  async downloadMedia({ url, platformKey, type = 'mp4', quality = '1080p', formatId = null, mediaUrl = null, imageUrls = null, onProgress = null, customFilename = null }) {
    const platform = PLATFORMS[platformKey] || {};
    
    let ext = 'mp4';
    if (formatId === 'photos-zip' || formatId === 'photos' || type === 'zip' || (quality && quality.includes('ZIP'))) {
      ext = 'zip';
    } else if (type === 'mp3' || type === 'audio') {
      ext = 'mp3';
    } else if (type === 'photo' || type === 'image' || (formatId && formatId.startsWith('slide_'))) {
      ext = 'jpg';
    }

    const { generateSikatFilename } = require('../utils/helpers');
    const sikatName = generateSikatFilename({
      platformKey,
      title: customFilename,
      quality,
      type: ext === 'zip' ? 'zip' : type,
      ext
    });

    const { filename, fullPath } = fileService.generateTempFilePath(sikatName, ext);

    const isZipRequest = formatId === 'photos-zip' || formatId === 'photos' || type === 'zip' || (quality && quality.includes('ZIP'));

    // FAST PATH 1: Direct Multi-Photo ZIP (Instantly zip without spawning yt-dlp!)
    if (isZipRequest && imageUrls && Array.isArray(imageUrls) && imageUrls.length > 0) {
      try {
        logger.info(`⚡ [FastPath] Zipping ${imageUrls.length} images directly...`);
        const zipResult = await fileService.zipImages(imageUrls, customFilename || platformKey);
        if (onProgress) {
          onProgress({ percent: 100, speed: '0MB/s', eta: '00:00', status: 'completed' });
        }
        return {
          filename: zipResult.filename,
          fullPath: zipResult.fullPath,
          size: zipResult.size,
          ext: 'zip'
        };
      } catch (fastZipErr) {
        logger.warn('Fast path zip failed, fallback to standard flow:', fastZipErr.message);
      }
    }

    // FAST PATH 2: Direct Single Image Stream (Instantly download single image without spawning yt-dlp!)
    if (!isZipRequest && (type === 'photo' || type === 'image' || (formatId && formatId.startsWith('slide_'))) && mediaUrl) {
      try {
        logger.info(`⚡ [FastPath] Downloading direct image stream: ${mediaUrl.substring(0, 80)}...`);
        await this.downloadDirectStream(mediaUrl, fullPath, onProgress);
        const stats = fs.statSync(fullPath);
        return {
          filename,
          fullPath,
          size: stats.size,
          ext: 'jpg'
        };
      } catch (fastImgErr) {
        logger.warn('Fast path image stream failed, fallback to standard flow:', fastImgErr.message);
      }
    }

    // 0. Check if multi-photo ZIP download is requested (Fallback when imageUrls not sent directly)
    if (isZipRequest) {
      try {
        logger.info(`📦 Creating Multi-Photo ZIP archive for: ${url}`);
        let mediaInfo = null;
        if (platformKey === 'tiktok' || url.includes('tiktok.com')) {
          mediaInfo = await platformService.fetchTikTokDirect(url);
        } else if (platformKey === 'twitter' || url.includes('twitter.com') || url.includes('x.com')) {
          mediaInfo = await platformService.fetchTwitterDirect(url);
        } else if (platformKey === 'threads' || url.includes('threads.net') || url.includes('threads.com')) {
          mediaInfo = await platformService.fetchThreadsDirect(url);
        } else if (platformKey === 'pinterest' || url.includes('pinterest.com') || url.includes('pin.it')) {
          mediaInfo = await platformService.fetchPinterestDirect(url);
        } else if (platformKey === 'facebook' || url.includes('facebook.com') || url.includes('fb.watch')) {
          mediaInfo = await platformService.fetchFacebookDirect(url);
        } else {
          mediaInfo = await this.getMediaInfo(url, platformKey);
        }

        const resolvedUrls = (mediaInfo.images && mediaInfo.images.length > 0)
          ? mediaInfo.images.map(img => typeof img === 'string' ? img : img.url)
          : (mediaInfo.coverUrl ? [mediaInfo.coverUrl] : []);

        if (resolvedUrls.length > 0) {
          const zipResult = await fileService.zipImages(resolvedUrls, customFilename || platformKey);
          if (onProgress) {
            onProgress({ percent: 100, speed: '0MB/s', eta: '00:00', status: 'completed' });
          }
          return {
            filename: zipResult.filename,
            fullPath: zipResult.fullPath,
            size: zipResult.size,
            ext: 'zip'
          };
        }
      } catch (zipErr) {
        logger.warn('Multi-photo ZIP creation failed:', zipErr.message);
      }
    }

    // 0.1 Check if single slide image download is requested
    if (formatId && formatId.startsWith('slide_')) {
      try {
        const slideIndex = parseInt(formatId.split('_')[1], 10) - 1;
        let mediaInfo = null;
        if (platformKey === 'tiktok' || url.includes('tiktok.com')) {
          mediaInfo = await platformService.fetchTikTokDirect(url);
        } else if (platformKey === 'twitter' || url.includes('twitter.com') || url.includes('x.com')) {
          mediaInfo = await platformService.fetchTwitterDirect(url);
        } else if (platformKey === 'threads' || url.includes('threads.net') || url.includes('threads.com')) {
          mediaInfo = await platformService.fetchThreadsDirect(url);
        } else if (platformKey === 'pinterest' || url.includes('pinterest.com') || url.includes('pin.it')) {
          mediaInfo = await platformService.fetchPinterestDirect(url);
        } else if (platformKey === 'facebook' || url.includes('facebook.com') || url.includes('fb.watch')) {
          mediaInfo = await platformService.fetchFacebookDirect(url);
        } else {
          mediaInfo = await this.getMediaInfo(url, platformKey);
        }

        let targetUrl = null;
        if (mediaInfo.images && mediaInfo.images[slideIndex]) {
          targetUrl = typeof mediaInfo.images[slideIndex] === 'string' ? mediaInfo.images[slideIndex] : mediaInfo.images[slideIndex].url;
        } else if (mediaInfo.coverUrl) {
          targetUrl = mediaInfo.coverUrl;
        }

        if (targetUrl) {
          logger.info(`📥 Downloading single slide #${slideIndex + 1}: ${targetUrl}`);
          await this.downloadDirectStream(targetUrl, fullPath, onProgress);
          const stats = fs.statSync(fullPath);
          return {
            filename,
            fullPath,
            size: stats.size,
            ext: 'jpg'
          };
        }
      } catch (slideErr) {
        logger.warn('Single slide download failed:', slideErr.message);
      }
    }

    // 1. Check if TikTok Direct Download is applicable
    if (platformKey === 'tiktok' || url.includes('tiktok.com')) {
      try {
        const ttData = await platformService.fetchTikTokDirect(url);
        let targetCdnUrl = ttData.videoUrl;

        if (type === 'mp3' || type === 'audio') {
          targetCdnUrl = ttData.musicUrl || ttData.videoUrl;
        } else if (type === 'photo' || type === 'image') {
          targetCdnUrl = ttData.coverUrl;
        }

        if (targetCdnUrl) {
          logger.info(`📥 Downloading direct TikTok CDN stream: ${targetCdnUrl}`);
          await this.downloadDirectStream(targetCdnUrl, fullPath, onProgress);
          const stats = fs.statSync(fullPath);

          return {
            filename,
            fullPath,
            size: stats.size,
            ext
          };
        }
      } catch (ttErr) {
        logger.warn('TikTok direct download failed, fallback to yt-dlp:', ttErr.message);
      }
    }

    // 2. Check if Pinterest Direct Download is applicable
    if (platformKey === 'pinterest' || url.includes('pinterest.com') || url.includes('pin.it')) {
      try {
        const pinData = await platformService.fetchPinterestDirect(url);
        let targetCdnUrl = pinData.coverUrl;

        if (type === 'mp4' || type === 'video') {
          targetCdnUrl = pinData.videoUrl || pinData.coverUrl;
        } else if (type === 'photo' || type === 'image') {
          targetCdnUrl = pinData.coverUrl;
        }

        if (targetCdnUrl) {
          logger.info(`📥 Downloading direct Pinterest CDN stream: ${targetCdnUrl}`);
          await this.downloadDirectStream(targetCdnUrl, fullPath, onProgress);
          const stats = fs.statSync(fullPath);

          return {
            filename,
            fullPath,
            size: stats.size,
            ext: pinData.isVideo ? 'mp4' : 'jpg'
          };
        }
      } catch (pinErr) {
        logger.warn('Pinterest direct download failed, fallback to yt-dlp:', pinErr.message);
      }
    }

    // 3. Check if Facebook Direct Download is applicable
    if (platformKey === 'facebook' || url.includes('facebook.com') || url.includes('fb.watch')) {
      try {
        const fbData = await platformService.fetchFacebookDirect(url);
        let targetCdnUrl = fbData.videoUrl;

        if (type === 'photo' || type === 'image') {
          targetCdnUrl = fbData.coverUrl || (fbData.images && fbData.images[0] ? (typeof fbData.images[0] === 'string' ? fbData.images[0] : fbData.images[0].url) : null);
        }

        if (targetCdnUrl) {
          logger.info(`📥 Downloading direct Facebook CDN stream: ${targetCdnUrl.substring(0, 80)}...`);
          await this.downloadDirectStream(targetCdnUrl, fullPath, onProgress);
          const stats = fs.statSync(fullPath);

          return {
            filename,
            fullPath,
            size: stats.size,
            ext: fbData.isVideo && type !== 'photo' && type !== 'image' ? 'mp4' : 'jpg'
          };
        }
      } catch (fbErr) {
        logger.warn('Facebook direct download failed, fallback to yt-dlp:', fbErr.message);
      }
    }

    // 4. Check if Threads Direct Download is applicable
    if (platformKey === 'threads' || url.includes('threads.net') || url.includes('threads.com')) {
      try {
        const threadsData = await platformService.fetchThreadsDirect(url);
        let targetCdnUrl = threadsData.videoUrl || threadsData.coverUrl;

        if (type === 'photo' || type === 'image') {
          targetCdnUrl = threadsData.coverUrl || threadsData.videoUrl;
        }

        if (targetCdnUrl) {
          logger.info(`📥 Downloading direct Threads CDN stream: ${targetCdnUrl}`);
          await this.downloadDirectStream(targetCdnUrl, fullPath, onProgress);
          const stats = fs.statSync(fullPath);

          return {
            filename,
            fullPath,
            size: stats.size,
            ext: threadsData.isVideo && type !== 'photo' && type !== 'image' ? 'mp4' : 'jpg'
          };
        }
      } catch (threadsErr) {
        logger.warn('Threads direct download failed, fallback to yt-dlp:', threadsErr.message);
      }
    }

    // 5. Check if Twitter/X Direct Download is applicable
    if (platformKey === 'twitter' || url.includes('twitter.com') || url.includes('x.com')) {
      try {
        const twData = await platformService.fetchTwitterDirect(url);
        let targetCdnUrl = twData.videoUrl || twData.coverUrl;

        if (type === 'photo' || type === 'image') {
          targetCdnUrl = twData.coverUrl || twData.videoUrl;
        }

        if (targetCdnUrl) {
          logger.info(`📥 Downloading direct Twitter/X CDN stream: ${targetCdnUrl}`);
          await this.downloadDirectStream(targetCdnUrl, fullPath, onProgress);
          const stats = fs.statSync(fullPath);

          return {
            filename,
            fullPath,
            size: stats.size,
            ext: twData.isVideo && type !== 'photo' && type !== 'image' ? 'mp4' : 'jpg'
          };
        }
      } catch (twErr) {
        logger.warn('Twitter direct download failed, fallback to yt-dlp:', twErr.message);
      }
    }

    // 6. Standard yt-dlp execution for YouTube, IG, etc.
    const outputTemplate = path.join(config.paths.downloads, `${path.parse(filename).name}.%(ext)s`);
    const args = [
      '--no-warnings',
      '--no-check-certificates',
      '--no-playlist',
      '--newline',
      '--js-runtimes', 'node',
      '-o', outputTemplate
    ];

    if (this.ffmpegPath) {
      args.push('--ffmpeg-location', this.ffmpegPath);
    }

    const cookieArgs = this.resolveCookieArgs(platformKey);
    if (cookieArgs.length > 0) {
      args.push(...cookieArgs);
    }

    if (platform.ytdlpArgs) {
      args.push(...platform.ytdlpArgs);
    }

    // Configure format arguments based on requested type
    if (type === 'mp3' || type === 'audio') {
      args.push(
        '-x',
        '--audio-format', 'mp3',
        '--audio-quality', quality.includes('320') ? '0' : '2',
        '-f', 'bestaudio/best'
      );
    } else if (type === 'photo' || type === 'image') {
      args.push(
        '--write-thumbnail',
        '--skip-download',
        '--convert-thumbnails', 'jpg'
      );
    } else {
      if (formatId && formatId !== 'best' && !formatId.includes('thumbnail') && formatId !== 'nowm') {
        args.push('-f', `${formatId}/best`);
      } else if (platformKey === 'twitter' || url.includes('twitter.com') || url.includes('x.com')) {
        args.push('-f', 'best[ext=mp4]/bestvideo+bestaudio/best');
      } else if (quality.includes('480') || quality.includes('sd')) {
        args.push('-f', 'bestvideo[height<=480][vcodec^=avc1]+bestaudio[acodec^=mp4a]/bestvideo[height<=480][vcodec^=avc1]+bestaudio/bestvideo[height<=480]+bestaudio/best[height<=480]/best[ext=mp4]/best');
      } else if (quality.includes('720')) {
        args.push('-f', 'bestvideo[height<=720][vcodec^=avc1]+bestaudio[acodec^=mp4a]/bestvideo[height<=720][vcodec^=avc1]+bestaudio/bestvideo[height<=720]+bestaudio/best[height<=720]/best[ext=mp4]/best');
      } else {
        args.push('-f', 'bestvideo[height<=1080][vcodec^=avc1]+bestaudio[acodec^=mp4a]/bestvideo[height<=1080][vcodec^=avc1]+bestaudio/bestvideo[height<=1080]+bestaudio/bestvideo+bestaudio/best[ext=mp4]/best');
      }
      args.push('--merge-output-format', 'mp4');
    }

    args.push(url);

    logger.info(`🚀 [YtDlpService] Starting yt-dlp download: ${url}`);

    const binary = await this.ensureBinaryAvailable();

    return new Promise((resolve, reject) => {
      const proc = spawn(binary, args, { windowsHide: true });
      let stderrLog = '';

      proc.stdout.on('data', (data) => {
        const line = data.toString();
        const progressMatch = line.match(/\[download\]\s+([\d\.]+)%\s+of\s+([~\d\.]+\w+)\s+at\s+([^\s]+)\s+ETA\s+([^\s]+)/i);
        if (progressMatch && onProgress) {
          const percent = parseFloat(progressMatch[1]);
          onProgress({
            percent: isNaN(percent) ? 0 : percent,
            total: progressMatch[2],
            speed: progressMatch[3],
            eta: progressMatch[4],
            status: 'downloading'
          });
        }
      });

      proc.stderr.on('data', (data) => stderrLog += data.toString());

      proc.on('close', (code) => {
        if (code === 0) {
          const baseName = path.parse(filename).name;
          const files = fs.readdirSync(config.paths.downloads);
          const found = files.find((f) => f.startsWith(baseName));

          if (found) {
            const actualPath = path.join(config.paths.downloads, found);
            const stats = fs.statSync(actualPath);
            const actualExt = path.extname(found).replace(/^\./, '');

            if (onProgress) {
              onProgress({
                percent: 100,
                speed: '0MB/s',
                eta: '00:00',
                status: 'completed',
                filename: found
              });
            }

            return resolve({
              filename: found,
              fullPath: actualPath,
              size: stats.size,
              ext: actualExt
            });
          }
        }

        logger.error(`Download failed with code ${code}: ${stderrLog}`);
        return reject(new Error(stderrLog.trim() || 'Gagal menyelesaikan pengunduhan file video.'));
      });

      proc.on('error', (err) => {
        logger.error('Error starting download process:', err);
        reject(err);
      });
    });
  }
}

module.exports = new YtDlpService();
