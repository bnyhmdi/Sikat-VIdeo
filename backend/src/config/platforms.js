/**
 * SikatVideo - Platform Configurations, Regex Patterns & yt-dlp Flags
 */

const PLATFORMS = {
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    domainRegex: /^(https?:\/\/)?(www\.|vt\.|vm\.|t\.)?tiktok\.com\/.*$/i,
    icon: 'music',
    color: '#000000',
    bgCard: '#FFFFFF',
    accentColor: '#00D1FF',
    badge: 'NO WM',
    badgeBg: '#FFDE00',
    description: 'Download Video TikTok tanpa watermark, audio MP3, & foto slideshow.',
    supported: ['mp4', 'mp3', 'photo'],
    supportedLabels: ['MP4 HD (No Watermark)', 'MP4 Original', 'MP3 Audio 320kbps', 'Cover HD'],
    ytdlpArgs: [
      '--no-warnings',
      '--no-check-certificates',
      '--add-header', 'Referer:https://www.tiktok.com/',
      '--add-header', 'User-Agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    ]
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    domainRegex: /^(https?:\/\/)?(www\.)?instagr(\.am|am\.com)\/(p|reel|reels|tv|stories)\/.*$/i,
    icon: 'camera',
    color: '#E1306C',
    bgCard: '#FFE5E5',
    accentColor: '#FF5C5C',
    badge: 'REELS / POST',
    badgeBg: '#FF5C5C',
    description: 'Unduh Reels, Post Carousel multi-foto, Story, & Audio MP3.',
    supported: ['mp4', 'mp3', 'photo'],
    supportedLabels: ['Reels MP4 1080p', 'Post Photo HD', 'Carousel ZIP', 'Audio MP3'],
    ytdlpArgs: [
      '--no-warnings',
      '--no-check-certificates',
      '--add-header', 'User-Agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    ]
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    domainRegex: /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/)|youtu\.be\/).*$/i,
    icon: 'play',
    color: '#FF0000',
    bgCard: '#FFF0E5',
    accentColor: '#FFDE00',
    badge: '4K / SHORTS',
    badgeBg: '#00D1FF',
    description: 'Sikat video Shorts, video panjang hingga 4K UHD, dan konversi ke MP3 instan.',
    supported: ['mp4', 'mp3'],
    supportedLabels: ['MP4 1080p 60FPS', 'MP4 720p HD', 'MP4 4K Ultra', 'Audio MP3 HQ (320kbps)'],
    ytdlpArgs: [
      '--no-warnings',
      '--no-check-certificates'
    ]
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    domainRegex: /^(https?:\/\/)?(www\.|m\.|web\.)?(facebook\.com|fb\.watch|fb\.com)\/.*$/i,
    icon: 'thumbs-up',
    color: '#1877F2',
    bgCard: '#E5F0FF',
    accentColor: '#1877F2',
    badge: 'HD 1080P',
    badgeBg: '#FF5C5C',
    description: 'Download video FB Watch, FB Reels, dan Video Grup publik dengan kualitas HD.',
    supported: ['mp4', 'mp3'],
    supportedLabels: ['MP4 HD 1080p', 'MP4 SD 480p', 'Audio Only MP3'],
    ytdlpArgs: [
      '--no-warnings',
      '--no-check-certificates',
      '--add-header', 'User-Agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    ]
  },
  pinterest: {
    id: 'pinterest',
    name: 'Pinterest',
    domainRegex: /^(https?:\/\/)?([a-z0-9]+\.)?(pinterest\.(com|id|ca|co\.uk|jp|es|de|fr)|pin\.it)\/.*$/i,
    icon: 'pin',
    color: '#E60023',
    bgCard: '#FFE5EC',
    accentColor: '#FF5C5C',
    badge: 'GIF / MP4',
    badgeBg: '#00D1FF',
    description: 'Simpan video ide kreatif, video resep, animasi GIF, dan foto estetika resolusi penuh.',
    supported: ['photo', 'mp4'],
    supportedLabels: ['MP4 Original HD', 'GIF Animation', 'High-Res Image Pin'],
    ytdlpArgs: [
      '--no-warnings',
      '--no-check-certificates'
    ]
  },
  twitter: {
    id: 'twitter',
    name: 'Twitter / X',
    domainRegex: /^(https?:\/\/)?(www\.|mobile\.)?(twitter\.com|x\.com)\/.*$/i,
    icon: 'twitter',
    color: '#000000',
    bgCard: '#F0F0F0',
    accentColor: '#00D1FF',
    badge: 'HD / GIF',
    badgeBg: '#FFDE00',
    description: 'Download video viral X (Twitter) dan GIF langsung ke galeri kamu.',
    supported: ['mp4', 'mp3', 'photo'],
    supportedLabels: ['MP4 1080p HD', 'MP4 720p', 'Animated GIF', 'Foto HD'],
    ytdlpArgs: [
      '--no-warnings',
      '--no-check-certificates',
      '--add-header', 'User-Agent:Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    ]
  },
  threads: {
    id: 'threads',
    name: 'Threads',
    domainRegex: /^(https?:\/\/)?([a-z0-9]+\.)?threads\.(net|com)\/.*$/i,
    icon: 'at-sign',
    color: '#000000',
    bgCard: '#E8F5E9',
    accentColor: '#00E599',
    badge: '1080P',
    badgeBg: '#00E599',
    description: 'Download video dan klip obrolan dari Threads Instagram dengan mudah.',
    supported: ['photo', 'mp4'],
    supportedLabels: ['MP4 Full HD', 'Original Audio', 'Foto HD'],
    ytdlpArgs: [
      '--no-warnings',
      '--no-check-certificates'
    ]
  }
};

function detectPlatformFromUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const clean = url.trim();
  for (const key in PLATFORMS) {
    if (PLATFORMS[key].domainRegex.test(clean)) {
      return PLATFORMS[key];
    }
  }
  return null;
}

module.exports = {
  PLATFORMS,
  detectPlatformFromUrl
};
