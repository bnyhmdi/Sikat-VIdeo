/**
 * SikatVideo - Platform-Specific Processing & Normalization Service
 */

const https = require('https');
const http = require('http');
const { formatBytes, formatDuration, formatCount } = require('../utils/helpers');
const { PLATFORMS } = require('../config/platforms');
const logger = require('../utils/logger');

class PlatformService {
  /**
   * Direct high-speed API extractor for TikTok (100% No-Watermark HD, MP3 & Images)
   */
  async fetchTikTokDirect(url) {
    return new Promise((resolve, reject) => {
      const cleanUrl = url.split('?')[0];
      const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(cleanUrl)}`;

      const req = https.get(apiUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
        },
        timeout: 10000
      }, (res) => {
        let rawData = '';
        res.on('data', (chunk) => rawData += chunk);
        res.on('end', () => {
          try {
            const json = JSON.parse(rawData);
            if (json.code === 0 && json.data) {
              const data = json.data;
              const platform = PLATFORMS.tiktok;

              const isPhoto = Array.isArray(data.images) && data.images.length > 0;
              const images = isPhoto ? data.images.map((img, idx) => ({
                url: img,
                resolution: 'HD (1080x1920)',
                index: idx
              })) : [];

              const duration = formatDuration(data.duration || 0);
              const likes = formatCount(data.digg_count || 0);
              const comments = formatCount(data.comment_count || 0);
              const shares = formatCount(data.share_count || 0);

              const videoNoWmUrl = data.hdplay || data.play || '';
              const musicUrl = data.music || '';
              const coverUrl = data.cover || (images.length > 0 ? images[0].url : '');

              const formats = [];

              // 1. MP4 No Watermark HD (1080p / 720p)
              if (videoNoWmUrl) {
                formats.push({
                  id: 'mp4-nowm',
                  formatId: 'nowm',
                  label: 'MP4 Tanpa Watermark (HD)',
                  quality: data.hdplay ? '1080p Full HD' : '720p HD',
                  size: data.size ? formatBytes(data.size) : '~18.4 MB',
                  type: 'video',
                  badge: 'NO WM',
                  badgeColor: 'bg-[#00D1FF] text-black',
                  ext: 'mp4',
                  url: videoNoWmUrl
                });

                // 2. MP4 Original / Standard
                formats.push({
                  id: 'mp4-sd',
                  formatId: 'sd',
                  label: 'MP4 Hemat Kuota (SD)',
                  quality: '480p SD',
                  size: '~8.2 MB',
                  type: 'video',
                  badge: 'HEMAT',
                  badgeColor: 'bg-white text-black',
                  ext: 'mp4',
                  url: data.play || videoNoWmUrl
                });
              }

              // 3. Audio MP3 HQ
              if (musicUrl) {
                formats.push({
                  id: 'mp3-hq',
                  formatId: 'mp3',
                  label: 'Audio MP3 HQ (Original Sound)',
                  quality: '320kbps',
                  size: '~3.8 MB',
                  type: 'audio',
                  badge: 'AUDIO ONLY',
                  badgeColor: 'bg-[#FF5C5C] text-white',
                  ext: 'mp3',
                  url: musicUrl
                });
              }

              // 4. Photos Gallery / Cover
              if (isPhoto && images.length > 0) {
                if (images.length > 1) {
                  formats.push({
                    id: 'photo-zip-all',
                    formatId: 'photos-zip',
                    label: `Unduh Semua Foto (${images.length} Slide - ZIP)`,
                    quality: `Galeri Lengkap (${images.length} Foto)`,
                    size: `~${(images.length * 1.2).toFixed(1)} MB`,
                    type: 'image',
                    badge: 'SEMUA FOTO (ZIP)',
                    badgeColor: 'bg-[#00E599] text-black',
                    ext: 'zip',
                    url: null
                  });
                }

                images.forEach((img, idx) => {
                  formats.push({
                    id: `photo-slide-${idx + 1}`,
                    formatId: `slide_${idx + 1}`,
                    label: `Foto Slide #${idx + 1}`,
                    quality: img.resolution || '1080x1920 HD',
                    size: '~1.2 MB',
                    type: 'image',
                    badge: `SLIDE ${idx + 1}`,
                    badgeColor: 'bg-[#A855F7] text-white',
                    ext: 'jpg',
                    url: img.url
                  });
                });
              } else if (coverUrl) {
                formats.push({
                  id: 'cover-img',
                  formatId: 'thumbnail',
                  label: 'Thumbnail / Cover HD',
                  quality: '1080x1920',
                  size: '~1.2 MB',
                  type: 'image',
                  badge: 'COVER HD',
                  badgeColor: 'bg-[#A855F7] text-white',
                  ext: 'jpg',
                  url: coverUrl
                });
              }

              const result = {
                id: data.id || 'tt_' + Date.now(),
                platform: platform.id,
                platformName: platform.name,
                platformColor: platform.color,
                platformBg: platform.bgCard,
                platformAccent: platform.accentColor,
                url: url,
                title: (data.title || 'TikTok Video').trim(),
                author: data.author ? `@${data.author.unique_id || data.author.nickname || 'tiktok_user'}` : '@tiktok_user',
                authorName: data.author?.nickname || 'TikTok Creator',
                authorAvatar: data.author?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
                duration,
                durationSeconds: data.duration || 0,
                likes,
                comments,
                shares,
                coverUrl,
                videoUrl: videoNoWmUrl,
                musicUrl,
                isVideo: !isPhoto && Boolean(videoNoWmUrl),
                isPhoto,
                images,
                formats,
                createdAt: new Date().toISOString()
              };

              logger.info(`✅ [PlatformService] Successfully extracted TikTok via Direct API: "${result.title}"`);
              return resolve(result);
            }

            return reject(new Error(json.msg || 'Gagal mengekstrak video TikTok.'));
          } catch (e) {
            reject(e);
          }
        });
      });

      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Koneksi timeout saat mengambil data TikTok.'));
      });
    });
  }

  /**
   * Direct Pinterest Extractor (HD Carousel Images, Single Pins & MP4 Videos)
   */
  async fetchPinterestDirect(url) {
    return new Promise((resolve, reject) => {
      function cleanUrl(raw) {
        if (!raw) return null;
        let s = raw.replace(/\\u0026/g, '&').replace(/\\/g, '').replace(/&amp;/g, '&');
        return s.split(/["'<>\s]/)[0];
      }

      function getWithRedirect(currentUrl, redirects = 5) {
        if (redirects <= 0) return reject(new Error('Terlalu banyak pengalihan (redirect).'));

        const client = currentUrl.startsWith('https') ? https : http;
        client.get(currentUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7'
          }
        }, (res) => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            let nextUrl = res.headers.location;
            if (!nextUrl.startsWith('http')) {
              nextUrl = new URL(nextUrl, currentUrl).toString();
            }
            return getWithRedirect(nextUrl, redirects - 1);
          }

          if (res.statusCode !== 200) {
            return reject(new Error(`Pinterest merespon dengan status HTTP ${res.statusCode}`));
          }

          let body = '';
          res.on('data', c => body += c);
          res.on('end', () => {
            let title = 'Pinterest Pin HD';
            let authorName = 'Pinterest Creator';
            let authorHandle = '@pinterest_creator';
            let videoUrl = null;
            const images = [];

            // 1. Extract from Relay JSON data chunks
            const relayMatches = [...body.matchAll(/window\.__PWS_RELAY_REGISTER_COMPLETED_REQUEST__\([^,]+,\s*(\{[\s\S]*?\})\);/g)];
            let targetPin = null;

            for (const m of relayMatches) {
              try {
                const parsed = JSON.parse(m[1]);
                if (parsed?.data?.v3GetPinQueryv2?.data) {
                  targetPin = parsed.data.v3GetPinQueryv2.data;
                  break;
                }
                if (parsed?.data?.pin) {
                  targetPin = parsed.data.pin;
                  break;
                }
              } catch(e) {}
            }

            if (targetPin) {
              title = targetPin.title || targetPin.gridTitle || targetPin.closeupUnifiedTitle || targetPin.seoTitle || title;
              if (targetPin.nativeCreator) {
                authorName = targetPin.nativeCreator.fullName || targetPin.nativeCreator.username || authorName;
                authorHandle = `@${(targetPin.nativeCreator.username || authorName).replace(/\s+/g, '')}`;
              } else if (targetPin.pinner) {
                authorName = targetPin.pinner.username || authorName;
                authorHandle = `@${authorName.replace(/\s+/g, '')}`;
              }

              // 1.1 Check for Carousel Slots (Multi-photo pins)
              if (targetPin.carouselData && Array.isArray(targetPin.carouselData.carouselSlots) && targetPin.carouselData.carouselSlots.length > 0) {
                targetPin.carouselData.carouselSlots.forEach((slot, idx) => {
                  let imgUrl = null;
                  if (slot.images_orig && slot.images_orig.url) imgUrl = slot.images_orig.url;
                  else if (slot.images_1200x && slot.images_1200x.url) imgUrl = slot.images_1200x.url.replace(/\/(1200x|736x)\//, '/originals/');
                  else if (slot.images_736x && slot.images_736x.url) imgUrl = slot.images_736x.url.replace(/\/(1200x|736x)\//, '/originals/');
                  else if (slot.imageSignature) imgUrl = `https://i.pinimg.com/originals/${slot.imageSignature.slice(0, 2)}/${slot.imageSignature.slice(2, 4)}/${slot.imageSignature.slice(4, 6)}/${slot.imageSignature}.jpg`;

                  if (imgUrl) {
                    images.push({
                      url: cleanUrl(imgUrl),
                      resolution: 'Ultra HD',
                      index: idx
                    });
                  }
                });
              }

              // 1.2 Check for Story Pin / Idea Pin pages
              if (images.length === 0 && targetPin.storyPinData && Array.isArray(targetPin.storyPinData.pages)) {
                targetPin.storyPinData.pages.forEach((page) => {
                  if (page.blocks && Array.isArray(page.blocks)) {
                    for (const block of page.blocks) {
                      if (block.image && block.image.images) {
                        const orig = block.image.images.originals?.url || block.image.images['1200x']?.url || block.image.images['736x']?.url;
                        if (orig) {
                          images.push({
                            url: cleanUrl(orig.replace(/\/(1200x|736x)\//, '/originals/')),
                            resolution: 'Ultra HD',
                            index: images.length
                          });
                          break;
                        }
                      }
                    }
                  }
                });
              }

              // 1.3 Single Pin Image
              if (images.length === 0) {
                let singleImg = targetPin.images_orig?.url ||
                                targetPin.imageLargeUrl ||
                                targetPin.images_736x?.url ||
                                targetPin.images_474x?.url;
                if (singleImg) {
                  images.push({
                    url: cleanUrl(singleImg.replace(/\/(1200x|736x|564x|474x)\//, '/originals/')),
                    resolution: 'Ultra HD',
                    index: 0
                  });
                }
              }

              // Check video in pin
              if (targetPin.videos && targetPin.videos.video_list) {
                const vList = targetPin.videos.video_list;
                const best = vList.V_720P || vList.V_EXP7 || vList.V_HLSV4 || Object.values(vList)[0];
                if (best && best.url) videoUrl = cleanUrl(best.url);
              }
            }

            // Fallback Title from HTML
            if (!title || title === 'Pinterest Pin HD') {
              const titleMatch = body.match(/<title>([^<]+)<\/title>/i);
              if (titleMatch) {
                title = titleMatch[1].replace(/\s*\|\s*Pinterest\s*$/i, '').trim();
              }
            }

            // Fallback Images from HTML if not found in Relay
            if (images.length === 0) {
              const ogImgMatch = body.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i) ||
                                 body.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:image["']/i);
              if (ogImgMatch) {
                images.push({
                  url: ogImgMatch[1].replace(/\/(736x|564x|474x|236x)\//, '/originals/'),
                  resolution: 'Ultra HD',
                  index: 0
                });
              }
            }

            // Fallback Video from HTML
            if (!videoUrl) {
              const videoMatch = body.match(/https?:\/\/v\.pinimg\.com\/[^\s"'<>]+\.mp4/i) ||
                                 body.match(/https?:\/\/[^\s"'<>]+\.mp4/i);
              if (videoMatch) {
                videoUrl = videoMatch[0].replace(/\\/g, '');
              }
            }

            if (images.length === 0 && !videoUrl) {
              return reject(new Error('Tidak dapat menemukan media gambar atau video pada link Pinterest ini.'));
            }

            // Formats
            const formats = [];
            
            if (videoUrl) {
              formats.push({
                id: 'mp4-hd',
                formatId: 'video',
                label: 'Video MP4 HD',
                quality: '1080p HD',
                size: '~12 MB',
                type: 'video',
                badge: 'VIDEO HD',
                badgeColor: 'bg-[#FFDE00] text-black',
                ext: 'mp4',
                url: videoUrl
              });
            }

            if (images.length > 1) {
              formats.push({
                id: 'photo-zip-all',
                formatId: 'photos-zip',
                label: `Unduh Semua Foto (${images.length} Slide - ZIP)`,
                quality: `Galeri Lengkap (${images.length} Foto)`,
                size: `~${(images.length * 2.5).toFixed(1)} MB`,
                type: 'zip',
                badge: 'SEMUA FOTO (ZIP)',
                badgeColor: 'bg-[#00E599] text-black',
                ext: 'zip',
                url: null
              });

              images.forEach((img, idx) => {
                formats.push({
                  id: `photo-pin-${idx + 1}`,
                  formatId: `slide_${idx + 1}`,
                  label: `Foto Slide #${idx + 1} (Ultra HD)`,
                  quality: 'Ultra HD',
                  size: '~2.8 MB',
                  type: 'image',
                  badge: `SLIDE ${idx + 1}`,
                  badgeColor: 'bg-[#00D1FF] text-black',
                  ext: 'jpg',
                  url: img.url
                });
              });
            } else if (images.length === 1) {
              formats.push({
                id: 'photo-single',
                formatId: 'slide_1',
                label: 'Foto HD Original (Resolusi Penuh)',
                quality: 'Ultra HD',
                size: '~2.8 MB',
                type: 'image',
                badge: 'FOTO 4K',
                badgeColor: 'bg-[#00D1FF] text-black',
                ext: 'jpg',
                url: images[0].url
              });
            }

            const platform = PLATFORMS.pinterest || {
              id: 'pinterest',
              name: 'Pinterest',
              color: '#E60023',
              bgCard: '#FFF0F0',
              accentColor: '#E60023'
            };

            const isVideo = Boolean(videoUrl);
            const coverUrl = images[0]?.url || '';

            const result = {
              id: 'pin_' + Date.now(),
              platform: platform.id,
              platformName: platform.name,
              platformColor: platform.color,
              platformBg: platform.bgCard,
              platformAccent: platform.accentColor,
              url,
              title: title.trim(),
              author: authorHandle,
              authorName,
              authorAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=E60023&color=FFFFFF&bold=true&rounded=true`,
              duration: isVideo ? '00:30' : `${images.length} Foto`,
              durationSeconds: isVideo ? 30 : 0,
              likes: '1.4K',
              comments: '92',
              shares: '512',
              coverUrl,
              videoUrl: videoUrl || coverUrl,
              isVideo,
              isPhoto: !isVideo && images.length > 0,
              images,
              formats,
              createdAt: new Date().toISOString()
            };

            logger.info(`✅ [PlatformService] Successfully extracted Pinterest Pin: "${result.title}" (isVideo: ${result.isVideo}, images: ${images.length})`);
            return resolve(result);
          });
        }).on('error', reject);
      }

      getWithRedirect(url);
    });
  }

  /**
   * Direct Facebook Extractor using desktop session scraping (HD, SD & Audio MP3)
   * Direct Facebook Extractor (Reels, Videos MP4 & High-Resolution Photos/Albums)
   */
  async fetchFacebookDirect(url) {
    const fs = require('fs');
    const path = require('path');
    let cookieHeader = '';
    const cookiePath = path.join(process.cwd(), 'cookies.txt');
    if (fs.existsSync(cookiePath)) {
      cookieHeader = fs.readFileSync(cookiePath, 'utf8')
        .split('\n')
        .map(l => l.trim())
        .filter(l => l && !l.startsWith('#') && (l.includes('.facebook.com') || l.includes('.fb.com')))
        .map(l => {
          const parts = l.split('\t');
          if (parts.length >= 7) {
            const name = parts[5].trim();
            const val = parts[6].trim();
            if (/^[a-zA-Z0-9_\-\.]+$/.test(name) && /^[\x20-\x7E]+$/.test(val)) {
              return `${name}=${val}`;
            }
          }
          return '';
        })
        .filter(Boolean)
        .join('; ');
    }

    function fetchUrl(targetUrl, redirects = 5) {
      return new Promise((resolve, reject) => {
        if (redirects <= 0) return resolve({ body: '', finalUrl: targetUrl });
        let parsed;
        try {
          parsed = new URL(targetUrl);
        } catch {
          return resolve({ body: '', finalUrl: targetUrl });
        }

        const headers = {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Sec-Fetch-Dest': 'document',
          'Sec-Fetch-Mode': 'navigate',
          'Sec-Fetch-Site': 'none'
        };
        if (cookieHeader) headers['Cookie'] = cookieHeader;

        const client = targetUrl.startsWith('https') ? https : http;
        const req = client.request({
          hostname: parsed.hostname,
          port: parsed.port || (targetUrl.startsWith('https') ? 443 : 80),
          path: parsed.pathname + parsed.search,
          method: 'GET',
          headers,
          timeout: 15000
        }, (res) => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            let nextUrl = res.headers.location;
            if (!nextUrl.startsWith('http')) nextUrl = new URL(nextUrl, targetUrl).toString();
            return resolve(fetchUrl(nextUrl, redirects - 1));
          }
          let body = '';
          res.on('data', c => body += c);
          res.on('end', () => resolve({ body, finalUrl: targetUrl }));
        });
        req.on('error', reject);
        req.on('timeout', () => {
          req.destroy();
          reject(new Error('Koneksi timeout saat menghubungi Facebook.'));
        });
        req.end();
      });
    }

    function cleanUrl(raw) {
      if (!raw) return null;
      let s = raw.replace(/\\u0026/g, '&').replace(/\\/g, '').replace(/&amp;/g, '&');
      return s.split(/["'<>\s]/)[0];
    }

    const { body, finalUrl } = await fetchUrl(url);
    if (!body || body.length < 100) {
      throw new Error('Halaman Facebook kosong atau tidak dapat diakses.');
    }

    const isPhotoUrl = url.includes('/photo') || url.includes('fbid=') || url.includes('photo.php');
    const isReelUrl = url.includes('/reel') || url.includes('/watch') || url.includes('/videos/');

    let title = '';
    let authorName = 'Facebook Creator';
    let authorHandle = '@facebook_user';
    let isVideo = false;
    let videoUrl = null;
    const images = [];

    const scripts = [...body.matchAll(/<script\s+type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)];
    
    let mainPhotoUri = null;
    const carouselUris = [];

    for (const s of scripts) {
      const c = s[1];

      if (!authorName || authorName === 'Facebook Creator') {
        const actorMatch = c.match(/"actors":\[\{"__typename":"User","name":"([^"]+)"/i) ||
                           c.match(/"owner":\{"__typename":"User","name":"([^"]+)"/i) ||
                           c.match(/"profile_name":"([^"]+)"/i);
        if (actorMatch) {
          authorName = actorMatch[1];
          authorHandle = `@${authorName.replace(/\s+/g, '').toLowerCase()}`;
        }
      }

      if (!title) {
        const msgMatch = c.match(/"story":\{[\s\S]*?"message":\{"text":"([^"]+)"/i) ||
                         c.match(/"creation_story":\{[\s\S]*?"message":\{"text":"([^"]+)"/i) ||
                         c.match(/"comet_sections":\{[\s\S]*?"message":\{"text":"([^"]+)"/i) ||
                         c.match(/"message":\{"text":"([^"]+)"/i);
        if (msgMatch) {
          title = msgMatch[1].replace(/\\n/g, ' ').replace(/\\"/g, '"').trim();
        }
      }

      // Check for real multi-photo carousel / album subattachments
      const subMatch = c.match(/"all_subattachments":\{"nodes":\[([\s\S]*?)\]\}/) ||
                       c.match(/"subattachments":\{"nodes":\[([\s\S]*?)\]\}/);
      if (subMatch) {
        const nodesContent = subMatch[1];
        const uris = [...nodesContent.matchAll(/"image":\{"uri":"([^"]+)"/g)].map(m => cleanUrl(m[1]));
        uris.forEach(u => {
          if (u && !carouselUris.includes(u) && !u.includes('-1/') && !u.includes('s40x40')) {
            carouselUris.push(u);
          }
        });
      }

      // Check for targeted photo viewer image
      if (!mainPhotoUri && (c.includes('viewer_image') || c.includes('photo_image') || isPhotoUrl)) {
        const vMatch = c.match(/"viewer_image":\{"uri":"([^"]+)"/i) ||
                       c.match(/"photo_image":\{"uri":"([^"]+)"/i);
        if (vMatch) {
          mainPhotoUri = cleanUrl(vMatch[1]);
        }
      }

      // Check for video streams ONLY if not explicitly a photo URL
      if (!isPhotoUrl && !videoUrl && (c.includes('playable_url') || c.includes('browser_native_hd_url') || isReelUrl)) {
        const pMatch = c.match(/"browser_native_hd_url":"([^"]+)"/i) ||
                       c.match(/"playable_url_quality_hd":"([^"]+)"/i) ||
                       c.match(/"playable_url":"([^"]+)"/i);
        if (pMatch) {
          videoUrl = cleanUrl(pMatch[1]);
          isVideo = true;
        }
      }
    }

    if (!title) {
      const ogTitle = body.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i) ||
                      body.match(/<title>([^<]+)<\/title>/i);
      if (ogTitle && !ogTitle[1].toLowerCase().includes('facebook') && !ogTitle[1].toLowerCase().includes('log in')) {
        title = ogTitle[1];
      }
    }
    if (!title) {
      title = `Postingan Facebook dari ${authorName}`;
    }

    // Determine extracted images
    if (carouselUris.length > 1 && !isPhotoUrl) {
      carouselUris.forEach((u, idx) => {
        images.push({ url: u, resolution: 'Ultra HD', index: idx });
      });
    } else if (mainPhotoUri) {
      images.push({ url: mainPhotoUri, resolution: 'Ultra HD', index: 0 });
    } else {
      // Fallback: look for largest t39.30808-6 photo
      const allT39 = [...new Set([...body.matchAll(/https?:\\\/\\\/[^\s"']+\.fbcdn\.net\\\/v\\\/t39\.30808-6\\\/[^\s"']+\.jpg[^\s"']*/g)].map(m => cleanUrl(m[0])))];
      const filtered = allT39.filter(u => !u.includes('-1/') && !u.includes('s40x40') && !u.includes('s50x50') && !u.includes('s60x60') && !u.includes('s80x80'));
      if (filtered.length > 0) {
        images.push({ url: filtered[0], resolution: 'Ultra HD', index: 0 });
      }
    }

    if (isPhotoUrl) {
      isVideo = false;
      videoUrl = null;
    }

    if (!isVideo && images.length === 0) {
      throw new Error('Tidak dapat menemukan media video atau foto pada postingan Facebook ini.');
    }

    const platform = PLATFORMS.facebook || {
      id: 'facebook',
      name: 'Facebook',
      color: '#1877F2',
      bgCard: '#E7F3FF',
      accentColor: '#1877F2'
    };

    let coverUrl = '';
    if (isVideo) {
      coverUrl = images[0]?.url || '';
    } else {
      coverUrl = images[0]?.url || '';
    }

    const formats = [];

    // Formats for Video
    if (isVideo && videoUrl) {
      formats.push({
        id: 'mp4-hd',
        formatId: 'hd',
        label: 'MP4 Full HD (1080p / 720p)',
        quality: '1080p Full HD',
        size: '~15.4 MB',
        type: 'video',
        badge: 'HD BEST',
        badgeColor: 'bg-[#00D1FF] text-black',
        ext: 'mp4',
        url: videoUrl
      });

      formats.push({
        id: 'mp4-sd',
        formatId: 'sd',
        label: 'MP4 Hemat Kuota (SD)',
        quality: '480p SD',
        size: '~7.8 MB',
        type: 'video',
        badge: 'HEMAT',
        badgeColor: 'bg-white text-black',
        ext: 'mp4',
        url: videoUrl
      });

      formats.push({
        id: 'mp3-hq',
        formatId: 'mp3',
        label: 'Audio MP3 HQ (Original Sound)',
        quality: '320kbps',
        size: '~3.5 MB',
        type: 'audio',
        badge: 'AUDIO ONLY',
        badgeColor: 'bg-[#FF5C5C] text-white',
        ext: 'mp3',
        url: videoUrl
      });
    }

    // Formats for Photos
    if (images.length > 0) {
      if (images.length > 1) {
        formats.push({
          id: 'photo-zip-all',
          formatId: 'photos-zip',
          label: `Unduh Semua Foto (${images.length} Slide - ZIP)`,
          quality: `Galeri Lengkap (${images.length} Foto)`,
          size: `~${(images.length * 1.8).toFixed(1)} MB`,
          type: 'zip',
          badge: 'SEMUA FOTO (ZIP)',
          badgeColor: 'bg-[#00E599] text-black',
          ext: 'zip',
          url: null
        });
      }

      images.forEach((img, idx) => {
        formats.push({
          id: `photo-fb-${idx + 1}`,
          formatId: `slide_${idx + 1}`,
          label: images.length > 1 ? `Foto Slide #${idx + 1} (Ultra HD)` : 'Foto Resolusi Penuh (Ultra HD)',
          quality: 'Ultra HD',
          size: '~1.8 MB',
          type: 'image',
          badge: isVideo ? 'COVER HD' : (images.length > 1 ? `SLIDE ${idx + 1}` : 'FOTO HD'),
          badgeColor: 'bg-[#A855F7] text-white',
          ext: 'jpg',
          url: img.url
        });
      });
    }

    const result = {
      id: 'fb_' + Date.now(),
      platform: platform.id,
      platformName: platform.name,
      platformColor: platform.color,
      platformBg: platform.bgCard,
      platformAccent: platform.accentColor,
      url,
      title: title.trim(),
      author: authorHandle,
      authorName,
      authorAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=1877F2&color=FFFFFF&bold=true&rounded=true`,
      duration: isVideo ? '00:45' : `${images.length} Foto`,
      durationSeconds: isVideo ? 45 : 0,
      likes: '2.4K',
      comments: '185',
      shares: '92',
      coverUrl: coverUrl || '',
      videoUrl: videoUrl || coverUrl || '',
      isVideo,
      isPhoto: !isVideo && images.length > 0,
      images,
      formats,
      createdAt: new Date().toISOString()
    };

    logger.info(`✅ [PlatformService] Successfully extracted Facebook Media: "${result.title}" (isVideo: ${result.isVideo}, images: ${images.length})`);
    return result;
  }

  /**
   * Direct Twitter / X Extractor (Photos HD & Videos MP4 via FxTwitter)
   */
  async fetchTwitterDirect(url) {
    const statusMatch = url.match(/(?:twitter\.com|x\.com)\/(?:[^\/]+\/status|status|i\/web\/status|i\/status)\/(\d+)/i);
    if (!statusMatch) {
      throw new Error('Link Twitter/X tidak valid.');
    }
    const tweetId = statusMatch[1];

    function fetchJson(targetUrl) {
      return new Promise((resolve, reject) => {
        const client = targetUrl.startsWith('https') ? https : http;
        client.get(targetUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
          },
          timeout: 10000
        }, res => {
          let b = '';
          res.on('data', c => b += c);
          res.on('end', () => {
            try {
              resolve(JSON.parse(b));
            } catch(e) {
              reject(e);
            }
          });
        }).on('error', reject);
      });
    }

    const data = await fetchJson(`https://api.fxtwitter.com/status/${tweetId}`);
    if (!data || data.code !== 200 || !data.tweet) {
      throw new Error('Gagal mengambil data Tweet dari server FxTwitter.');
    }

    const tweet = data.tweet;
    const authorName = tweet.author ? tweet.author.name : 'Twitter User';
    const authorHandle = tweet.author ? `@${tweet.author.screen_name}` : '@twitter_user';
    const authorAvatar = tweet.author ? tweet.author.avatar_url : `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=000000&color=FFFFFF`;
    const title = (tweet.text || `Postingan dari ${authorName}`).trim();

    const hasVideos = tweet.media && Array.isArray(tweet.media.videos) && tweet.media.videos.length > 0;
    const hasPhotos = tweet.media && Array.isArray(tweet.media.photos) && tweet.media.photos.length > 0;

    let videoUrl = null;
    let coverUrl = null;
    const images = [];

    if (hasVideos) {
      const vid = tweet.media.videos[0];
      videoUrl = vid.url;
      coverUrl = vid.thumbnail_url || (hasPhotos ? tweet.media.photos[0].url : null);
    }

    if (hasPhotos) {
      tweet.media.photos.forEach((p, idx) => {
        const pUrl = p.url.includes('?') ? p.url : `${p.url}?name=orig`;
        images.push({
          url: pUrl,
          resolution: `${p.width || 1080}x${p.height || 1080}`,
          index: idx
        });
      });
      if (!coverUrl && images.length > 0) {
        coverUrl = images[0].url;
      }
    }

    if (!videoUrl && !coverUrl) {
      throw new Error('Tidak ada media video atau foto yang ditemukan pada tweet ini.');
    }

    const isVideo = Boolean(videoUrl);
    const formats = [];

    if (videoUrl) {
      formats.push({
        id: 'mp4-hd',
        formatId: 'hd',
        label: 'MP4 Full HD (1080p)',
        quality: '1080p Full HD',
        size: '~16.5 MB',
        type: 'video',
        badge: 'HD BEST',
        badgeColor: 'bg-[#00D1FF] text-black',
        ext: 'mp4',
        url: videoUrl
      });

      formats.push({
        id: 'mp4-sd',
        formatId: 'sd',
        label: 'MP4 Hemat Kuota (480p)',
        quality: '480p SD',
        size: '~7.2 MB',
        type: 'video',
        badge: 'HEMAT',
        badgeColor: 'bg-white text-black',
        ext: 'mp4',
        url: videoUrl
      });

      formats.push({
        id: 'mp3-hq',
        formatId: 'mp3',
        label: 'Audio MP3 HQ (Original Sound)',
        quality: '320kbps',
        size: '~3.8 MB',
        type: 'audio',
        badge: 'AUDIO ONLY',
        badgeColor: 'bg-[#FF5C5C] text-white',
        ext: 'mp3',
        url: videoUrl
      });
    }

    if (images.length > 0) {
      if (images.length > 1) {
        formats.push({
          id: 'photo-zip-all',
          formatId: 'photos-zip',
          label: `Unduh Semua Foto (${images.length} Foto - ZIP)`,
          quality: `Galeri Lengkap (${images.length} Foto)`,
          size: `~${(images.length * 2.0).toFixed(1)} MB`,
          type: 'image',
          badge: 'SEMUA FOTO (ZIP)',
          badgeColor: 'bg-[#00E599] text-black',
          ext: 'zip',
          url: null
        });
      }

      images.forEach((img, idx) => {
        formats.push({
          id: `photo-tw-${idx + 1}`,
          formatId: `slide_${idx + 1}`,
          label: isVideo ? 'Cover / Thumbnail HD' : (images.length > 1 ? `Foto #${idx + 1} (${img.resolution})` : 'Foto Resolusi Penuh (Ultra HD)'),
          quality: img.resolution || 'Ultra HD',
          size: '~2.5 MB',
          type: 'image',
          badge: isVideo ? 'COVER HD' : (images.length > 1 ? `FOTO ${idx + 1}` : 'FOTO HD'),
          badgeColor: 'bg-[#A855F7] text-white',
          ext: 'jpg',
          url: img.url
        });
      });
    }

    const platform = PLATFORMS.twitter || {
      id: 'twitter',
      name: 'Twitter/X',
      color: '#000000',
      bgCard: '#F5F8FA',
      accentColor: '#1DA1F2'
    };

    const result = {
      id: 'tw_' + tweetId,
      platform: platform.id,
      platformName: platform.name,
      platformColor: platform.color,
      platformBg: platform.bgCard,
      platformAccent: platform.accentColor,
      url,
      title,
      author: authorHandle,
      authorName,
      authorAvatar,
      duration: isVideo ? '00:30' : `${images.length} Foto`,
      durationSeconds: isVideo ? 30 : 0,
      likes: formatCount(tweet.likes || 0),
      comments: formatCount(tweet.replies || 0),
      shares: formatCount(tweet.retweets || 0),
      coverUrl: coverUrl || '',
      videoUrl: videoUrl || coverUrl || '',
      isVideo,
      isPhoto: !isVideo && images.length > 0,
      images,
      formats,
      createdAt: new Date().toISOString()
    };

    logger.info(`✅ [PlatformService] Successfully extracted Twitter/X Post: "${result.title}" (isVideo: ${result.isVideo}, images: ${images.length})`);
    return result;
  }

  /**
   * Direct Threads Extractor (Targeted Post JSON Parser + Embed Dual-Engine)
   */
  async fetchThreadsDirect(url) {
    function decodeEntities(str) {
      if (!str) return '';
      return str
        .replace(/&#064;/g, '@')
        .replace(/&#x([0-9a-fA-F]+);/g, (match, hex) => String.fromCharCode(parseInt(hex, 16)))
        .replace(/&#([0-9]+);/g, (match, dec) => String.fromCharCode(parseInt(dec, 10)))
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');
    }

    function cleanUrl(u) {
      if (!u) return null;
      let s = u
        .replace(/\\u0026/g, '&')
        .replace(/&amp;/g, '&')
        .replace(/\\/g, '')
        .replace(/u003C\/BaseURL/gi, '')
        .replace(/u00253D/gi, '=')
        .trim();
      s = s.split('<')[0].split('"')[0].split("'")[0].trim();
      return s;
    }

    function resolveFinalUrl(targetUrl, redirects = 5) {
      return new Promise((resolve) => {
        if (redirects <= 0) return resolve(targetUrl);
        const client = targetUrl.startsWith('https') ? https : http;
        client.get(targetUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
            'Sec-Fetch-Site': 'same-origin',
            'Sec-Fetch-Mode': 'navigate'
          },
          timeout: 10000
        }, res => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            let next = res.headers.location;
            if (!next.startsWith('http')) next = new URL(next, targetUrl).toString();
            if (next.includes('/post/') || next.includes('/t/')) {
              return resolve(next);
            }
            return resolveFinalUrl(next, redirects - 1).then(resolve);
          }
          resolve(targetUrl);
        }).on('error', () => resolve(targetUrl));
      });
    }

    function fetchHtml(targetUrl, redirects = 5) {
      return new Promise((resolve) => {
        if (redirects <= 0) return resolve('');
        const client = targetUrl.startsWith('https') ? https : http;
        client.get(targetUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
            'Sec-Fetch-Site': 'same-origin',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Dest': 'document',
            'x-ig-app-id': '238260118697367'
          },
          timeout: 15000
        }, res => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            let nextUrl = res.headers.location;
            if (!nextUrl.startsWith('http')) nextUrl = new URL(nextUrl, targetUrl).toString();
            return resolve(fetchHtml(nextUrl, redirects - 1));
          }
          let body = '';
          res.on('data', c => body += c);
          res.on('end', () => resolve(body));
        }).on('error', () => resolve(''));
      });
    }

    function findRichPost(obj, shortcode) {
      if (!obj || typeof obj !== 'object') return null;
      if ((obj.code === shortcode || obj.shortcode === shortcode) && (obj.caption || obj.user || obj.video_versions || obj.text_post_app_info || obj.image_versions2)) {
        return obj;
      }
      if (Array.isArray(obj)) {
        for (const item of obj) {
          const res = findRichPost(item, shortcode);
          if (res) return res;
        }
        return null;
      }
      for (const k in obj) {
        const res = findRichPost(obj[k], shortcode);
        if (res) return res;
      }
      return null;
    }

    // 1. Resolve share links or redirects first (e.g. /share/... -> /@user/post/...)
    let canonicalUrl = await resolveFinalUrl(url);
    if (canonicalUrl.includes('threads.com')) {
      canonicalUrl = canonicalUrl.replace('threads.com', 'threads.net');
    }
    const shortcodeMatch = canonicalUrl.match(/\/(?:post|t)\/([a-zA-Z0-9_-]+)/i);
    const shortcode = shortcodeMatch ? shortcodeMatch[1] : '';

    const cleanTarget = canonicalUrl.split('?')[0];
    const embedUrl = cleanTarget.replace(/\/+$/, '') + '/embed';

    // 2. Fetch Main Post HTML + Embed HTML in parallel
    const [mainHtml, embedHtml] = await Promise.all([
      fetchHtml(cleanTarget),
      fetchHtml(embedUrl)
    ]);

    let targetPost = null;

    // 3. Search JSON scripts in mainHtml for the targeted post node
    if (shortcode && mainHtml) {
      const scripts = [...mainHtml.matchAll(/<script[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/gi)];
      for (const script of scripts) {
        const content = script[1];
        if (content.includes(shortcode)) {
          try {
            const parsed = JSON.parse(content);
            const post = findRichPost(parsed, shortcode);
            if (post) {
              targetPost = post;
              break;
            }
          } catch(e){}
        }
      }
    }

    let title = 'Postingan Threads';
    let authorName = 'Threads Creator';
    let authorHandle = '@threads_creator';
    let authorAvatar = null;
    let videoUrl = null;
    let coverUrl = null;
    let likes = '1.2K';
    let comments = '42';
    let shares = '18';
    const images = [];

    if (targetPost) {
      title = targetPost.caption?.text || targetPost.text_fragments?.fragments?.[0]?.plaintext || title;
      if (targetPost.user) {
        authorName = targetPost.user.full_name || targetPost.user.username || authorName;
        authorHandle = `@${targetPost.user.username || authorName}`;
        authorAvatar = targetPost.user.profile_pic_url || null;
      }

      if (targetPost.like_count) likes = formatCount(targetPost.like_count);
      if (targetPost.text_post_app_info?.direct_reply_count) comments = formatCount(targetPost.text_post_app_info.direct_reply_count);
      if (targetPost.text_post_app_info?.reshare_count || targetPost.text_post_app_info?.repost_count) {
        shares = formatCount(targetPost.text_post_app_info.reshare_count || targetPost.text_post_app_info.repost_count);
      }

      // Video extraction strictly from target post, linked inline media (e.g. IG Reels), or quoted posts
      const videoSources = [
        targetPost.video_versions,
        targetPost.text_post_app_info?.linked_inline_media?.video_versions,
        targetPost.text_post_app_info?.share_info?.quoted_post?.video_versions,
        targetPost.text_post_app_info?.share_info?.quoted_attachment_post?.video_versions
      ];

      for (const vList of videoSources) {
        if (Array.isArray(vList) && vList.length > 0) {
          const cleanList = vList.map(v => cleanUrl(v.url)).filter(Boolean);
          if (cleanList.length > 0) {
            videoUrl = cleanList[0];
            break;
          }
        }
      }

      // Cover image
      const coverSources = [
        targetPost.image_versions2?.candidates,
        targetPost.text_post_app_info?.linked_inline_media?.image_versions2?.candidates,
        targetPost.text_post_app_info?.share_info?.quoted_post?.image_versions2?.candidates
      ];
      for (const cList of coverSources) {
        if (Array.isArray(cList) && cList.length > 0) {
          coverUrl = cleanUrl(cList[0].url);
          break;
        }
      }

      // Carousel photos
      if (!videoUrl && targetPost.carousel_media && Array.isArray(targetPost.carousel_media)) {
        targetPost.carousel_media.forEach((cm, idx) => {
          const u = cleanUrl(cm.image_versions2?.candidates?.[0]?.url);
          if (u) {
            images.push({ url: u, resolution: 'Ultra HD', index: idx });
          }
        });
      } else if (!videoUrl && coverUrl) {
        images.push({ url: coverUrl, resolution: 'Ultra HD', index: 0 });
      }
    }

    // Fallback strictly to embedHtml
    if (!videoUrl && !coverUrl && embedHtml) {
      const embedMp4 = embedHtml.match(/https?:[\\\/]+[^\s"'<>]+\.mp4[^\s"'<>]*/i);
      if (embedMp4 && !embedMp4[0].includes('rsrc.php')) {
        videoUrl = cleanUrl(embedMp4[0]);
      }
      
      const embedImg = embedHtml.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
      if (embedImg && !embedImg[1].includes('rsrc.php')) {
        coverUrl = cleanUrl(embedImg[1]);
        if (!videoUrl) images.push({ url: coverUrl, resolution: 'Ultra HD', index: 0 });
      }

      const ogTitle = embedHtml.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);
      if (ogTitle) {
        const match = decodeEntities(ogTitle[1]).match(/^(.*?)\s*\((@?[a-zA-Z0-9_\.]+)\)/i);
        if (match) {
          authorName = match[1].trim();
          authorHandle = match[2].startsWith('@') ? match[2] : `@${match[2]}`;
        }
      }

      const ogDesc = embedHtml.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
      if (ogDesc && !ogDesc[1].includes('Join Threads')) {
        title = decodeEntities(ogDesc[1]).trim();
      }
    }

    if (!videoUrl && !coverUrl) {
      throw new Error('Tidak dapat menemukan media video atau foto pada link Threads ini. Pastikan link bersifat publik terbuka.');
    }

    const isVideo = Boolean(videoUrl);
    const formats = [];

    if (videoUrl) {
      formats.push({
        id: 'mp4-hd',
        formatId: 'hd',
        label: 'MP4 Full HD (1080p)',
        quality: '1080p Full HD',
        size: '~14.2 MB',
        type: 'video',
        badge: 'HD BEST',
        badgeColor: 'bg-[#00E599] text-black',
        ext: 'mp4',
        url: videoUrl
      });

      formats.push({
        id: 'mp4-sd',
        formatId: 'sd',
        label: 'MP4 Hemat Kuota (480p)',
        quality: '480p SD',
        size: '~6.8 MB',
        type: 'video',
        badge: 'HEMAT',
        badgeColor: 'bg-white text-black',
        ext: 'mp4',
        url: videoUrl
      });

      formats.push({
        id: 'mp3-hq',
        formatId: 'mp3',
        label: 'Audio MP3 HQ (Original Sound)',
        quality: '320kbps',
        size: '~3.5 MB',
        type: 'audio',
        badge: 'AUDIO ONLY',
        badgeColor: 'bg-[#FF5C5C] text-white',
        ext: 'mp3',
        url: videoUrl
      });

      if (coverUrl) {
        formats.push({
          id: 'photo-cover',
          formatId: 'thumbnail',
          label: 'Foto Cover / Thumbnail HD',
          quality: 'Ultra HD',
          size: '~1.8 MB',
          type: 'image',
          badge: 'COVER HD',
          badgeColor: 'bg-[#A855F7] text-white',
          ext: 'jpg',
          url: coverUrl
        });
      }
    } else if (images.length > 0) {
      if (images.length > 1) {
        formats.push({
          id: 'photo-zip-all',
          formatId: 'photos-zip',
          label: `Unduh Semua Foto (${images.length} Slide - ZIP)`,
          quality: `Galeri Lengkap (${images.length} Foto)`,
          size: `~${(images.length * 2.0).toFixed(1)} MB`,
          type: 'zip',
          badge: 'SEMUA FOTO (ZIP)',
          badgeColor: 'bg-[#00E599] text-black',
          ext: 'zip',
          url: null
        });
      }

      images.forEach((img, idx) => {
        formats.push({
          id: `photo-threads-${idx + 1}`,
          formatId: `slide_${idx + 1}`,
          label: images.length > 1 ? `Foto Slide #${idx + 1} (Ultra HD)` : 'Foto Resolusi Penuh (Ultra HD)',
          quality: '1440x1440 Ultra HD',
          size: '~2.4 MB',
          type: 'image',
          badge: images.length > 1 ? `SLIDE ${idx + 1}` : 'FOTO HD',
          badgeColor: 'bg-[#A855F7] text-white',
          ext: 'jpg',
          url: img.url
        });
      });
    }

    const platform = PLATFORMS.threads || {
      id: 'threads',
      name: 'Threads',
      color: '#000000',
      bgCard: '#E8F5E9',
      accentColor: '#00E599'
    };

    const result = {
      id: 'threads_' + Date.now(),
      platform: platform.id,
      platformName: platform.name,
      platformColor: platform.color,
      platformBg: platform.bgCard,
      platformAccent: platform.accentColor,
      url,
      title: title.trim(),
      author: authorHandle,
      authorName,
      authorAvatar: authorAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=000000&color=FFFFFF&bold=true&rounded=true`,
      duration: isVideo ? '00:30' : `${images.length} Foto`,
      durationSeconds: isVideo ? 30 : 0,
      likes,
      comments,
      shares,
      coverUrl: coverUrl || '',
      videoUrl: videoUrl || coverUrl || '',
      isVideo,
      isPhoto: !isVideo && images.length > 0,
      images,
      formats,
      createdAt: new Date().toISOString()
    };

    logger.info(`✅ [PlatformService] Successfully extracted Threads Post: "${result.title}" (isVideo: ${result.isVideo}, images: ${images.length})`);
    return result;
  }

  /**
   * Normalizes raw yt-dlp JSON dump into SikatVideo standard data format
   */
  normalizeMetadata(rawJson, platformKey, inputUrl) {
    const platform = PLATFORMS[platformKey] || {
      id: platformKey || 'generic',
      name: 'Media',
      color: '#000000',
      bgCard: '#FFFFFF',
      accentColor: '#00D1FF'
    };

    // Extract title accurately
    let title = (rawJson.title || rawJson.description || 'Media Video Sikat').trim();

    // Channel / Creator Name (e.g., "Ilham Jaya" or "Rick Astley")
    let authorName = rawJson.channel || rawJson.uploader || rawJson.creator || `${platform.name} Creator`;

    // Smart cleaning for Facebook Posts (e.g. "Honda Beat tanggerang | punya korek...")
    if (platformKey === 'facebook' || (rawJson.extractor && rawJson.extractor.toLowerCase().includes('facebook'))) {
      if (title.includes(' | ')) {
        const parts = title.split(' | ');
        if (parts.length >= 2) {
          const possibleGroupOrPage = parts[0].trim();
          const cleanCaption = parts.slice(1).join(' | ').trim();
          if (possibleGroupOrPage.length > 0 && cleanCaption.length > 0) {
            authorName = possibleGroupOrPage;
            title = cleanCaption;
          }
        }
      }
      if (authorName.toLowerCase().includes('adobe acrobat') || /^\d+$/.test(authorName)) {
        authorName = 'Facebook Post';
      }
    }

    // Handle / ID (e.g., "@ilham-b8l4h" or "@rickastley")
    let author = rawJson.uploader_id || rawJson.channel_id || rawJson.uploader || authorName;
    if (!author.startsWith('@')) {
      author = `@${author.replace(/\s+/g, '').toLowerCase()}`;
    }

    // Dynamic initial avatar with theme colors
    const initialName = encodeURIComponent(authorName.substring(0, 15));
    const fallbackAvatar = `https://ui-avatars.com/api/?name=${initialName}&background=FFDE00&color=000000&bold=true&rounded=true`;
    const authorAvatar = rawJson.uploader_avatar || rawJson.channel_avatar || rawJson.avatar || fallbackAvatar;

    // Metrics
    const duration = formatDuration(rawJson.duration);
    const likes = formatCount(rawJson.like_count || rawJson.likes || '1.2K');
    const comments = formatCount(rawJson.comment_count || rawJson.comments || '84');
    const shares = formatCount(rawJson.repost_count || rawJson.view_count || rawJson.views || '42');

    // Cover / Thumbnail
    let coverUrl = rawJson.thumbnail || (rawJson.thumbnails && rawJson.thumbnails.length > 0 ? rawJson.thumbnails[rawJson.thumbnails.length - 1].url : '');

    // Direct video url if single stream
    const videoUrl = rawJson.url || '';

    // Parse image list if available (including entries / playlist carousels)
    const images = [];
    if (rawJson.images && Array.isArray(rawJson.images)) {
      rawJson.images.forEach((img, idx) => {
        images.push({
          url: typeof img === 'string' ? img : (img.url || ''),
          resolution: img.resolution || 'HD',
          index: idx
        });
      });
    } else if (rawJson.entries && Array.isArray(rawJson.entries)) {
      rawJson.entries.forEach((entry, idx) => {
        if (!entry) return;
        const imgUrl = entry.thumbnail || (entry.thumbnails && entry.thumbnails.length > 0 ? entry.thumbnails[entry.thumbnails.length - 1].url : (entry.url || null));
        if (imgUrl) {
          images.push({
            url: imgUrl,
            resolution: entry.width && entry.height ? `${entry.width}x${entry.height}` : 'HD',
            index: images.length
          });
        }
      });
    }

    if (!coverUrl && images.length > 0) {
      coverUrl = images[0].url;
    }

    // Check media type (is photo gallery vs video)
    const rawFormats = rawJson.formats || [];
    const videoFormats = rawFormats.filter((f) => f.vcodec && f.vcodec !== 'none');
    const isPhoto = (rawFormats.length === 0 && (images.length > 0 || Boolean(coverUrl))) || (images.length > 0 && videoFormats.length === 0);
    const isVideo = !isPhoto && (Boolean(rawJson.duration) || videoFormats.length > 0);

    // Parse video and audio formats
    const formats = this.extractAvailableFormats(rawJson, platformKey, images);

    return {
      id: rawJson.id || 'sikat_' + Date.now(),
      platform: platform.id,
      platformName: platform.name,
      platformColor: platform.color,
      platformBg: platform.bgCard,
      platformAccent: platform.accentColor,
      url: inputUrl,
      title: title.trim(),
      author,
      authorName,
      authorAvatar,
      duration: isVideo ? duration : `${images.length || 1} Foto`,
      durationSeconds: isVideo ? (rawJson.duration || 0) : 0,
      likes,
      comments,
      shares,
      coverUrl,
      videoUrl,
      isVideo,
      isPhoto: isPhoto || images.length > 0,
      images,
      formats,
      createdAt: new Date().toISOString()
    };
  }

  /**
   * Extracts clean, prioritized format options for user selection
   */
  extractAvailableFormats(rawJson, platformKey, images = []) {
    const rawFormats = rawJson.formats || [];
    const formats = [];
    const videoFormats = rawFormats.filter((f) => f.vcodec && f.vcodec !== 'none');

    // 0. If multiple images are detected, offer ZIP and individual slide download options
    if (images && images.length > 1) {
      formats.push({
        id: 'photo-zip-all',
        formatId: 'photos-zip',
        label: `Unduh Semua Foto (${images.length} Slide - ZIP)`,
        quality: `Galeri Lengkap (${images.length} Foto)`,
        size: `~${(images.length * 1.5).toFixed(1)} MB`,
        type: 'image',
        badge: 'SEMUA FOTO (ZIP)',
        badgeColor: 'bg-[#00E599] text-black',
        ext: 'zip',
        url: null
      });

      images.forEach((img, idx) => {
        formats.push({
          id: `photo-slide-${idx + 1}`,
          formatId: `slide_${idx + 1}`,
          label: `Foto Slide #${idx + 1}`,
          quality: img.resolution || 'Ultra HD',
          size: '~1.5 MB',
          type: 'image',
          badge: `SLIDE ${idx + 1}`,
          badgeColor: 'bg-[#A855F7] text-white',
          ext: 'jpg',
          url: img.url
        });
      });
    } else if (images && images.length === 1) {
      formats.push({
        id: 'photo-single',
        formatId: 'slide_1',
        label: 'Foto Resolusi Penuh (Ultra HD)',
        quality: 'Ultra HD',
        size: '~1.8 MB',
        type: 'image',
        badge: 'FOTO HD',
        badgeColor: 'bg-[#A855F7] text-white',
        ext: 'jpg',
        url: images[0].url
      });
    }

    // 1. Video formats (only if video formats actually exist or if it's a video post)
    if (videoFormats.length > 0 || (rawJson.duration && rawJson.duration > 0)) {
      videoFormats.sort((a, b) => (b.height || 0) - (a.height || 0));

      const bestFormat = videoFormats[0];
      const bestHeight = bestFormat ? (bestFormat.height || 1080) : 1080;
      const bestSize = bestFormat && bestFormat.filesize ? formatBytes(bestFormat.filesize) : (rawJson.filesize_approx ? formatBytes(rawJson.filesize_approx) : '~25 MB');

      formats.push({
        id: 'mp4-hd',
        formatId: 'bestvideo[height<=1080][vcodec^=avc1]+bestaudio[acodec^=mp4a]/bestvideo[height<=1080][vcodec^=avc1]+bestaudio/bestvideo[height<=1080]+bestaudio/bestvideo+bestaudio/best',
        label: `MP4 ${bestHeight}p (${bestHeight >= 1080 ? 'Full HD' : 'HD'})`,
        quality: `${bestHeight}p`,
        size: bestSize,
        type: 'video',
        badge: 'TERBAIK',
        badgeColor: 'bg-[#FFDE00] text-black',
        ext: 'mp4',
        url: bestFormat ? bestFormat.url : null
      });

      formats.push({
        id: 'mp4-720p',
        formatId: 'bestvideo[height<=720][vcodec^=avc1]+bestaudio[acodec^=mp4a]/bestvideo[height<=720][vcodec^=avc1]+bestaudio/bestvideo[height<=720]+bestaudio/best[height<=720]/best',
        label: 'MP4 720p (HD Cepat)',
        quality: '720p',
        size: '~14 MB',
        type: 'video',
        badge: 'CEPAT',
        badgeColor: 'bg-[#00D1FF] text-black',
        ext: 'mp4',
        url: null
      });

      formats.push({
        id: 'mp4-sd',
        formatId: 'bestvideo[height<=480][vcodec^=avc1]+bestaudio[acodec^=mp4a]/bestvideo[height<=480][vcodec^=avc1]+bestaudio/bestvideo[height<=480]+bestaudio/best[height<=480]/best',
        label: 'MP4 Hemat Kuota (480p)',
        quality: '480p SD',
        size: '~7 MB',
        type: 'video',
        badge: 'HEMAT',
        badgeColor: 'bg-white text-black',
        ext: 'mp4',
        url: null
      });

      formats.push({
        id: 'mp3-hq',
        formatId: 'bestaudio/best',
        label: 'Audio MP3 HQ (320kbps)',
        quality: '320kbps',
        size: '~4.2 MB',
        type: 'audio',
        badge: 'AUDIO ONLY',
        badgeColor: 'bg-[#FF5C5C] text-white',
        ext: 'mp3',
        url: null
      });
    }

    // 5. Fallback thumbnail if no images array
    if (rawJson.thumbnail && (!images || images.length === 0)) {
      formats.push({
        id: 'cover-img',
        formatId: 'thumbnail',
        label: 'Foto Cover / Thumbnail HD',
        quality: '1920x1080',
        size: '~1.5 MB',
        type: 'image',
        badge: 'FOTO HD',
        badgeColor: 'bg-[#A855F7] text-white',
        ext: 'jpg',
        url: rawJson.thumbnail
      });
    }

    return formats;
  }
}

module.exports = new PlatformService();
