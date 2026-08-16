/**
 * SikatVideo - General Helper Utilities
 */

const sanitize = require('sanitize-filename');
const path = require('path');

function generateUniqueCode(length = 6) {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generateSikatFilename({ platformKey = 'media', title = '', quality = '', type = 'mp4', ext = null } = {}) {
  let defaultExt = 'mp4';
  if (type === 'mp3' || type === 'audio') defaultExt = 'mp3';
  else if (type === 'photo' || type === 'image') defaultExt = 'jpg';
  else if (type === 'zip') defaultExt = 'zip';

  const cleanExt = (ext || defaultExt).replace(/^\./, '');
  const uniqueCode = generateUniqueCode(6);
  
  const platformNames = {
    tiktok: 'TikTok',
    instagram: 'Instagram',
    youtube: 'YouTube',
    facebook: 'Facebook',
    pinterest: 'Pinterest',
    twitter: 'Twitter',
    threads: 'Threads'
  };
  const platformStr = platformNames[platformKey] || (platformKey ? platformKey.charAt(0).toUpperCase() + platformKey.slice(1) : 'Media');

  let label = platformStr;
  if (type === 'mp3' || type === 'audio') {
    label += '_Audio_HQ';
  } else if (type === 'photo' || type === 'image') {
    label += '_Foto_HD';
  } else if (quality) {
    const cleanQuality = quality.replace(/[^a-zA-Z0-9]/g, '');
    if (cleanQuality) label += `_${cleanQuality}`;
  }

  return `SikatVideo_${label}_${uniqueCode}.${cleanExt}`;
}

function sanitizeCleanFilename(name, fallback = 'SikatVideo_media.mp4') {
  if (!name || typeof name !== 'string') return fallback;
  const ext = path.extname(name) || '';
  const base = path.basename(name, ext);
  const cleanBase = sanitize(base.replace(/[^\x20-\x7E]/g, '_').replace(/[\\/:*?"<>|]/g, '_').trim()).substring(0, 60);
  return `${cleanBase || 'SikatVideo_media'}${ext}`;
}

function formatContentDisposition(rawFilename, fallback = 'sikatvideo_media.mp4') {
  if (!rawFilename) return `attachment; filename="${fallback}"`;
  
  const ext = path.extname(rawFilename) || '.mp4';
  const nameWithoutExt = path.basename(rawFilename, ext);
  
  // Strictly ASCII-safe fallback
  let asciiName = nameWithoutExt.replace(/[^a-zA-Z0-9_\-]/g, '_').replace(/_+/g, '_').trim();
  if (!asciiName) asciiName = 'sikatvideo_media';
  const safeAsciiFilename = `${asciiName.substring(0, 50)}${ext}`;
  
  // RFC 5987 UTF-8 encoded filename for modern browsers
  const encodedFilename = encodeURIComponent(path.basename(rawFilename));
  
  return `attachment; filename="${safeAsciiFilename}"; filename*=UTF-8''${encodedFilename}`;
}

function formatBytes(bytes, decimals = 1) {
  if (!bytes || isNaN(bytes) || bytes <= 0) return 'N/A';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

function formatDuration(seconds) {
  if (!seconds || isNaN(seconds) || seconds <= 0) return '00:00';
  const sec = Math.floor(seconds);
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = sec % 60;

  if (hrs > 0) {
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function formatCount(count) {
  if (!count || isNaN(count)) return '0';
  const num = Number(count);
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return num.toString();
}

function cleanMediaUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const parsed = new URL(rawUrl.trim());
    // Remove typical tracking parameters across all social platforms
    const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'igsh', 'igshid', 'fbclid', 'xmt', 't', 's', 'ref', 'source', 'share_id', 'feature'];
    trackingParams.forEach((param) => parsed.searchParams.delete(param));
    return parsed.toString();
  } catch (e) {
    return rawUrl.trim();
  }
}

function formatSuccessResponse(data, message = null) {
  const res = {
    success: true,
    data,
    timestamp: new Date().toISOString()
  };
  if (message) res.message = message;
  return res;
}

function formatErrorResponse(code, message, details = null) {
  const errorObj = {
    code: code || 'INTERNAL_ERROR',
    message: message || 'Terjadi kesalahan pada sistem.'
  };

  if (details && process.env.NODE_ENV !== 'production') {
    errorObj.details = details;
  }

  return {
    success: false,
    error: errorObj,
    timestamp: new Date().toISOString()
  };
}

module.exports = {
  generateUniqueCode,
  generateSikatFilename,
  sanitizeCleanFilename,
  formatContentDisposition,
  formatBytes,
  formatDuration,
  formatCount,
  cleanMediaUrl,
  formatSuccessResponse,
  formatErrorResponse
};
