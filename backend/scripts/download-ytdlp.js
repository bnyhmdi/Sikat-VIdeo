/**
 * SikatVideo - yt-dlp Auto-Downloader Script
 * Automatically fetches the latest standalone yt-dlp executable for the host OS.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

const BIN_DIR = path.resolve(__dirname, '..', 'bin');

function getPlatformBinaryInfo() {
  const platform = process.platform;
  const arch = process.arch;

  if (platform === 'win32') {
    return {
      fileName: 'yt-dlp.exe',
      url: 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe',
      isWindows: true
    };
  } else if (platform === 'darwin') {
    return {
      fileName: 'yt-dlp',
      url: 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos',
      isWindows: false
    };
  } else {
    // Linux / FreeBSD / other Unix (Standalone ELF binary with bundled Python)
    let url = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux';
    if (arch === 'arm64' || arch === 'aarch64') {
      url = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux_aarch64';
    } else if (arch === 'arm') {
      url = 'https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux_armv7l';
    }
    return {
      fileName: 'yt-dlp',
      url,
      isWindows: false
    };
  }
}

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    
    function requestWithRedirect(currentUrl) {
      https.get(currentUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) SikatVideo/1.0' }
      }, (response) => {
        // Handle 301 / 302 redirects
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          return requestWithRedirect(response.headers.location);
        }

        if (response.statusCode !== 200) {
          return reject(new Error(`Failed to download binary: HTTP ${response.statusCode}`));
        }

        response.pipe(file);

        file.on('finish', () => {
          file.close(resolve);
        });
      }).on('error', (err) => {
        fs.unlink(destPath, () => {});
        reject(err);
      });
    }

    requestWithRedirect(url);
  });
}

async function setup() {
  console.log('⚡ [SikatVideo] Checking yt-dlp binary configuration...');

  // Ensure bin directory exists
  if (!fs.existsSync(BIN_DIR)) {
    fs.mkdirSync(BIN_DIR, { recursive: true });
  }

  const { fileName, url, isWindows } = getPlatformBinaryInfo();
  const targetPath = path.join(BIN_DIR, fileName);

  // Check if binary already exists in bin/
  if (fs.existsSync(targetPath)) {
    try {
      const stats = fs.statSync(targetPath);
      if (stats.size > 1024 * 1024) { // At least 1MB
        console.log(`✅ [SikatVideo] yt-dlp binary already exists at ${targetPath} (${(stats.size / 1024 / 1024).toFixed(1)} MB).`);
        return;
      }
    } catch (e) {
      // Continue download
    }
  }

  // Check if yt-dlp is available globally on system PATH
  try {
    const systemVersion = execSync('yt-dlp --version', { stdio: 'pipe' }).toString().trim();
    console.log(`ℹ️ [SikatVideo] Found global system yt-dlp version: ${systemVersion}`);
  } catch (e) {
    // Not installed globally
  }

  console.log(`📥 [SikatVideo] Downloading latest yt-dlp for ${process.platform} (${process.arch})...`);
  console.log(`🔗 URL: ${url}`);

  try {
    await downloadFile(url, targetPath);

    // Make executable on Unix
    if (!isWindows) {
      try {
        fs.chmodSync(targetPath, 0o755);
      } catch (e) {
        console.warn('⚠️ [SikatVideo] Failed to set chmod +x on binary:', e.message);
      }
    }

    console.log(`🎉 [SikatVideo] Successfully downloaded yt-dlp binary to: ${targetPath}`);
  } catch (err) {
    console.warn(`⚠️ [SikatVideo] Could not auto-download yt-dlp binary (${err.message}).`);
    console.warn('💡 The backend will fall back to using global yt-dlp from system PATH or python.');
  }
}

if (require.main === module) {
  setup().catch((err) => {
    console.error('❌ Setup error:', err);
  });
}

module.exports = { setup, getPlatformBinaryInfo };
