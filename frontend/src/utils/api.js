/**
 * SikatVideo - Frontend API Client
 * Connects React UI to Express.js Backend (Works both on Localhost and Vercel Serverless)
 */

const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  if (typeof window !== 'undefined') {
    // When running locally on port 5173 without proxy, default to 3000
    if (window.location.hostname === 'localhost' && window.location.port === '5173') {
      return 'http://localhost:3000/api';
    }
    // In production / Vercel / same origin deployment
    return '/api';
  }
  return '/api';
};

const API_BASE_URL = getApiBaseUrl();

/**
 * Fetch real media metadata from backend
 */
export async function fetchMediaInfo(url) {
  try {
    const response = await fetch(`${API_BASE_URL}/info`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ url })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result?.error?.message || 'Gagal mengambil data video dari platform ini.');
    }

    return result.data;
  } catch (error) {
    console.error('API fetchMediaInfo error:', error);
    throw error;
  }
}

/**
 * Start download session and listen to SSE progress
 */
export function startDownloadWithProgress({ url, type, quality, formatId, mediaUrl, imageUrls, title, author, coverUrl, onProgress, onComplete, onError }) {
  fetch(`${API_BASE_URL}/download/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      url,
      type,
      quality,
      formatId,
      mediaUrl,
      imageUrls,
      title,
      author,
      coverUrl
    })
  })
  .then((res) => res.json())
  .then((data) => {
    if (!data.success || !data.data?.downloadId) {
      throw new Error(data?.error?.message || 'Gagal memulai sesi pengunduhan.');
    }

    const downloadId = data.data.downloadId;
    const progressUrl = `${API_BASE_URL}/download/progress/${downloadId}`;
    const eventSource = new EventSource(progressUrl);

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);

        if (payload.type === 'progress') {
          if (onProgress) {
            onProgress({
              percent: payload.percent,
              speed: payload.speed,
              eta: payload.eta,
              status: payload.status
            });
          }
        } else if (payload.type === 'complete') {
          eventSource.close();
          const origin = typeof window !== 'undefined' ? window.location.origin : '';
          const base = API_BASE_URL.replace(/\/api\/?$/, '');
          const fileDownloadUrl = payload.downloadUrl.startsWith('http')
            ? payload.downloadUrl
            : `${base || origin}${payload.downloadUrl}`;

          if (onComplete) {
            onComplete({
              downloadUrl: fileDownloadUrl,
              fileName: payload.fileName,
              size: payload.size
            });
          }
        } else if (payload.type === 'error') {
          eventSource.close();
          if (onError) onError(new Error(payload.message || 'Terjadi kesalahan saat mengunduh.'));
        }
      } catch (err) {
        console.error('Error parsing SSE event:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.warn('SSE stream closed or encountered error:', err);
      eventSource.close();
    };
  })
  .catch((err) => {
    if (onError) onError(err);
  });
}
