# ⚡ SikatVideo - Express.js & yt-dlp Backend API

Backend API production-ready untuk downloader video, audio, dan foto HD tanpa watermark dari 7 platform media sosial (TikTok, Instagram, YouTube, Facebook, Pinterest, Twitter/X, Threads).

---

## 🚀 Fitur Utama
- **7 Platform Terintegrasi**: TikTok (No Watermark), Instagram (Reels & Carousel Photos), YouTube (Shorts & 4K), Facebook, Pinterest, Twitter/X, Threads.
- **Engine yt-dlp Mutakhir**: Ekstraksi metadata JSON & unduhan via child process dengan auto-fallback.
- **Real-Time Progress (SSE)**: Server-Sent Events untuk streaming persentase unduhan real-time.
- **Multi-Format**: MP4 (Full HD 1080p, 720p, 480p), MP3 (320kbps Audio Only), dan ZIP Foto Gallery.
- **Ringan & Cepat**: Tanpa database berat (menggunakan persistent JSON storage).
- **Keamanan & Rate Limiting**: Helmet security headers, rate limiting per IP, sanitasi URL & filename.
- **Auto-Cleanup Temp Files**: Cron job pembersihan file temporer otomatis setiap jam.

---

## 🗂️ Struktur Direktori

```
backend/
├── bin/                          # Binary executable yt-dlp & ffmpeg
├── data/                         # Persistent JSON database (history.json)
├── downloads/                    # File temporer unduhan (auto-cleanup)
├── logs/                         # File logging Winston (error.log, combined.log)
├── scripts/
│   └── download-ytdlp.js         # Auto-downloader binary yt-dlp untuk host OS
├── src/
│   ├── config/
│   │   ├── index.js              # Environment & constants configuration
│   │   └── platforms.js          # Regex & platform-specific configurations
│   ├── controllers/
│   │   ├── downloadController.js # Download streaming & SSE progress controller
│   │   ├── infoController.js     # Media metadata controller
│   │   └── historyController.js  # CRUD history controller
│   ├── middleware/
│   │   ├── validateUrl.js        # Validasi URL & deteksi platform
│   │   ├── rateLimiter.js        # IP rate limiter
│   │   ├── errorHandler.js       # Centralized global error handler
│   │   ├── corsConfig.js         # CORS configuration untuk frontend Vite
│   │   └── security.js           # Helmet headers & security
│   ├── models/
│   │   └── History.js            # History JSON file database model
│   ├── routes/
│   │   ├── index.js              # Main API router aggregator
│   │   ├── info.js               # POST /api/info
│   │   ├── download.js           # /api/download/*
│   │   ├── history.js            # /api/history/*
│   │   └── platforms.js          # GET /api/platforms
│   ├── services/
│   │   ├── ytDlpService.js       # yt-dlp engine wrapper & child process executor
│   │   ├── platformService.js    # Metadata normalization & format builder
│   │   └── fileService.js        # File stream, archiver ZIP, cron cleanup
│   ├── utils/
│   │   ├── helpers.js            # Helpers (sanitize, formatBytes, formatDuration)
│   │   ├── logger.js             # Winston structured logger
│   │   └── constants.js          # Error codes & constants
│   └── app.js                    # Express app initialization
├── .env.example
├── Dockerfile
├── package.json
└── server.js                     # HTTP server entry point
```

---

## 📦 Instalasi & Menjalankan Backend

### 1. Install Dependencies & Binary yt-dlp
```bash
cd backend
npm install
```
*(Script `postinstall` akan otomatis mengunduh binary executable `yt-dlp` yang sesuai dengan sistem operasi Anda ke dalam folder `bin/`)*

### 2. Jalankan Server Development
```bash
npm run dev
```
Server akan berjalan di **`http://localhost:3000`**.

---

## 📡 Daftar Endpoint API

### 1. Metadata / Info Media
- **`POST /api/info`**
  - **Body:** `{ "url": "https://www.tiktok.com/@user/video/123456789" }`
  - **Response:** Data video, thumbnail, judul, uploader, durasi, dan daftar format yang tersedia.

### 2. Download Media
- **`POST /api/download/start`**: Memulai download di background untuk dipantau via SSE.
- **`GET /api/download/progress/:id`**: Server-Sent Events (SSE) streaming progress persentase, kecepatan, dan ETA.
- **`GET /api/download/file/:id`**: Unduh file binary hasil download.
- **`POST /api/download`**: Unduh langsung streaming binary file secara sinkron.
- **`POST /api/download/photos-zip`**: Kompresi multiple gambar carousel menjadi file ZIP.

### 3. Riwayat Unduhan (History)
- **`GET /api/history`**: Mengambil daftar riwayat unduhan.
- **`POST /api/history`**: Menyimpan riwayat unduhan baru.
- **`DELETE /api/history/:id`**: Menghapus item riwayat tertentu.
- **`DELETE /api/history`**: Membersihkan seluruh riwayat unduhan.

### 4. Daftar Platform
- **`GET /api/platforms`**: Mengambil daftar platform yang didukung beserta badge & status formatnya.

### 5. Health Check
- **`GET /api/health`**: Memeriksa status kesehatan server backend.
