/**
 * SikatVideo Backend Constants & Error Codes
 */

const ERROR_CODES = {
  INVALID_URL: 'INVALID_URL',
  PLATFORM_NOT_SUPPORTED: 'PLATFORM_NOT_SUPPORTED',
  PLATFORM_ERROR: 'PLATFORM_ERROR',
  VIDEO_UNAVAILABLE: 'VIDEO_UNAVAILABLE',
  FORMAT_NOT_FOUND: 'FORMAT_NOT_FOUND',
  DOWNLOAD_FAILED: 'DOWNLOAD_FAILED',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  RATE_LIMITED: 'RATE_LIMITED',
  YTDLP_ERROR: 'YTDLP_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  FILE_NOT_FOUND: 'FILE_NOT_FOUND'
};

const ERROR_MESSAGES = {
  [ERROR_CODES.INVALID_URL]: 'URL tidak valid atau format tautan tidak dikenali.',
  [ERROR_CODES.PLATFORM_NOT_SUPPORTED]: 'Platform media sosial ini belum didukung.',
  [ERROR_CODES.PLATFORM_ERROR]: 'Gagal mengambil data dari platform. Coba periksa apakah video bersifat privat.',
  [ERROR_CODES.VIDEO_UNAVAILABLE]: 'Video tidak ditemukan, telah dihapus, atau dibatasi umur/privat.',
  [ERROR_CODES.FORMAT_NOT_FOUND]: 'Format atau resolusi yang diminta tidak tersedia untuk konten ini.',
  [ERROR_CODES.DOWNLOAD_FAILED]: 'Gagal memproses pengunduhan file.',
  [ERROR_CODES.FILE_TOO_LARGE]: 'Ukuran file melebihi batas maksimum server (2GB).',
  [ERROR_CODES.RATE_LIMITED]: 'Terlalu banyak permintaan dalam waktu singkat. Mohon tunggu beberapa saat.',
  [ERROR_CODES.YTDLP_ERROR]: 'Terjadi kesalahan pada mesin ekstraksi media.',
  [ERROR_CODES.INTERNAL_ERROR]: 'Terjadi kesalahan internal pada server.',
  [ERROR_CODES.FILE_NOT_FOUND]: 'File hasil download sudah kadaluarsa atau tidak ditemukan.'
};

const SUPPORTED_MEDIA_TYPES = {
  MP4: 'mp4',
  MP3: 'mp3',
  PHOTO: 'photo',
  ZIP: 'zip'
};

module.exports = {
  ERROR_CODES,
  ERROR_MESSAGES,
  SUPPORTED_MEDIA_TYPES
};
