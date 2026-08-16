<div align="center">

# ⚡ SIKAT VIDEO!
### Multi-Platform Video & Media Downloader Tanpa Watermark
**Dikembangkan dengan ❤️ oleh [Januarc Project](mailto:januarcproject@gmail.com)**

[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-v20+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![yt-dlp](https://img.shields.io/badge/yt--dlp-Latest-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://github.com/yt-dlp/yt-dlp)
[![PWA](https://img.shields.io/badge/PWA-Ready-FFDE00?style=for-the-badge&logo=pwa&logoColor=black)](https://web.dev/progressive-web-apps/)
[![License](https://img.shields.io/badge/License-MIT-00E599?style=for-the-badge)](LICENSE)

<br />

<p align="center">
  <b>SIKAT VIDEO!</b> adalah platform modern downloader media & video super cepat dengan estetika <b>Neo-Brutalist</b> yang tegas, animasi bertumpuk (<i>stacked clapping cards</i>), feedback audio interaktif 8-bit, dan dukungan <b>Progressive Web App (PWA)</b> mandiri.
</p>

</div>

---

## ✨ Fitur Unggulan

- 🎬 **Unduh Tanpa Watermark**: Bersihkan watermark dari TikTok, Instagram Reels, Facebook Video, dan Shorts secara instan.
- ⚡ **Dual-Engine Architecture (Direct SSR + yt-dlp Engine)**:
  - **Fast-Path Engine**: Ekstraksi langsung dalam < 1 detik via reverse-engineered internal stream parser (Instagram, Threads, Pinterest, Twitter).
  - **Power-Path Engine**: yt-dlp binary integration dengan multi-thread stream resolver & bypass pembatasan format.
- 📸 **Multi-Slide Carousel & Bulk ZIP Archiver**:
  - Unduh per-slide foto resolusi Ultra HD (Instagram, Facebook, Pinterest, Threads).
  - Sekali klik **"Unduh Semua (ZIP)"** — server langsung mengemas seluruh galeri foto ke dalam satu berkas `.zip` utuh tanpa corrupt.
- 🎵 **Audio MP3 HQ Extraction**: Ambil audio/musik original dari video dengan konversi otomatis ke 320kbps MP3 melalui integrasi FFmpeg.
- 📊 **Real-time SSE Download Progress**: Pemantauan proses unduhan dan *merging* audio-video secara live melalui Server-Sent Events (SSE).
- 📱 **Official PWA (Progressive Web App)**:
  - Dapat dipasang (*Install App*) langsung ke Android, iOS, Windows, macOS, dan Linux.
  - Ikon resmi dengan *maskable adaptive support*, splash screen, dan *offline shell caching*.
- 🎨 **Neo-Brutalist Visual Design**:
  - Palet warna berani (`#FFDE00`, `#00D1FF`, `#00E599`, `#FF5C5C`).
  - Animasi per-huruf interaktif, WebGL dynamic background shader, dan efek suara retro pop/boing.

---

## 🌐 Platform yang Didukung

| Platform | Format Video | Audio MP3 | Foto / Carousel | ZIP Archive |
| :--- | :---: | :---: | :---: | :---: |
| **TikTok** | ✅ Full HD (No WM) | ✅ MP3 HQ | ✅ Slide Foto | ✅ Lengkap |
| **Instagram** | ✅ Reels / Feed (1080p) | ✅ Original Audio | ✅ Multi-Slide HD | ✅ Lengkap |
| **YouTube / Shorts** | ✅ 1080p / 720p / 480p | ✅ Audio 320kbps | ✅ Thumbnail HD | ➖ |
| **Facebook** | ✅ HD / SD Video | ✅ MP3 Audio | ✅ Foto Resolusi Tinggi | ➖ |
| **Twitter / X** | ✅ 1080p Full HD MP4 | ✅ MP3 HQ | ✅ Foto HD | ➖ |
| **Pinterest** | ✅ Video HD | ✅ Original Audio | ✅ Multi-Slide Pin | ✅ Lengkap |
| **Threads** | ✅ Progressive MP4 | ✅ MP3 HQ | ✅ Foto Carousel | ✅ Lengkap |

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 + Vite 6
- **Styling**: Tailwind CSS v4 + Custom Neo-Brutalist Utility System
- **Icons**: Lucide React Icons
- **Animation & FX**: Canvas Confetti, Web Audio API Synth Engine, WebGL Fragment Shader
- **PWA**: Service Worker (`sw.js`) + Web App Manifest v2

### Backend
- **Runtime**: Node.js (v20+)
- **Server**: Express.js (REST API + SSE Stream)
- **Downloader Core**: `yt-dlp` (Native Binary) + `ffmpeg-static`
- **Archiving**: Node.js `archiver` (High-compression ZIP pipeline)
- **Logging & Security**: Winston Logger, Helmet, CORS, Rate Limiting

---

## 📁 Struktur Direktori Proyek

```
SikatVideo/
├── frontend/                     # React + Vite Frontend Application
│   ├── public/
│   │   ├── favicon.png           # PWA & Browser Icons
│   │   ├── manifest.json         # PWA Web App Manifest
│   │   ├── sw.js                 # PWA Service Worker & Cache Strategy
│   │   └── qris_januarc_store.png# Official QRIS Traktir Kopi Asset
│   ├── src/
│   │   ├── components/           # UI Components (Hero, Navbar, ResultCard, Footer, etc.)
│   │   ├── utils/                # API Client, Audio SFX, Platforms Config
│   │   ├── App.jsx               # Main Application Orchestrator
│   │   ├── index.css             # Neo-Brutalist Global CSS & Keyframes
│   │   └── main.jsx              # App Entry & Service Worker Registration
│   ├── package.json
│   └── vite.config.js
│
├── backend/                      # Node.js + Express Backend Service
│   ├── bin/                      # yt-dlp binary executable
│   ├── downloads/                # Clean temporary media output folder
│   ├── src/
│   │   ├── controllers/          # Media & Download Controller
│   │   ├── middleware/           # URL Validator & Error Handlers
│   │   ├── routes/               # API Endpoints (/api/info, /api/download)
│   │   ├── services/             # PlatformService, YtDlpService, FileService
│   │   └── server.js             # Express Server Initialization
│   ├── cookies.txt               # Optional Session Cookies for yt-dlp
│   └── package.json
│
└── README.md
```

---

## 🚀 Panduan Instalasi & Menjalankan Lokal

### 1. Prasyarat
- **Node.js** (versi 18.x atau lebih baru disarankan)
- **NPM** atau **PNPM** / **Yarn**

### 2. Clone Repositori
```bash
git clone https://github.com/bnyhamdi/SikatVideo.git
cd SikatVideo
```

### 3. Jalankan Backend
```bash
cd backend
npm install
npm run dev
```
> Server backend akan berjalan di **http://localhost:5000**

### 4. Jalankan Frontend
Buka terminal baru:
```bash
cd frontend
npm install
npm run dev
```
> Aplikasi web frontend akan berjalan di **http://localhost:5173**

---

## 📡 Dokumentasi Endpoint API

### 1. `POST /api/info`
Mendapatkan metadata lengkap video, opsi kualitas, dan daftar foto.
```json
// Request Body
{
  "url": "https://www.tiktok.com/@user/video/123456789"
}
```

### 2. `POST /api/download/start`
Memulai proses pengunduhan media dengan pelacakan Server-Sent Events (SSE).
```json
// Request Body
{
  "url": "https://www.tiktok.com/@user/video/123456789",
  "type": "video",
  "quality": "1080p",
  "formatId": "hd"
}
```

### 3. `GET /api/download/progress/:taskId`
Stream SSE untuk memantau persentase progres unduhan dan penggabungan secara real-time.

### 4. `GET /api/download/file/:fileName`
Mengunduh berkas media final yang telah selesai diproses.

---

## ☕ Dukung Pengembang (Traktir Kopi)

Jika Anda merasa proyek ini bermanfaat dan membantu aktivitas harian Anda, pertimbangkan untuk mendukung biaya server dan kopi developer melalui **QRIS**:

<div align="center">
  <img src="frontend/public/qris_januarc_store.png" width="220" alt="QRIS Januarc Project" style="border: 4px solid black; box-shadow: 6px 6px 0px 0px #000;" />
  <p><b>Scan dengan GoPay, OVO, DANA, ShopeePay, BCA, Mandiri, BRI, BNI & Semua Mobile Banking</b></p>
</div>

---

## 📬 Kontak & Kolaborasi

Punya pertanyaan, request platform baru, atau ingin berkolaborasi? Hubungi kami langsung:

- 👤 **Pengembang**: Januarc Project
- ✉️ **Email**: [januarcproject@gmail.com](mailto:januarcproject@gmail.com)
- 🌐 **Website**: [Sikat Video!](http://localhost:5173)

---

## ⚖️ Lisensi & Penafian (Disclaimer)

Proyek ini dirilis di bawah lisensi **[MIT License](LICENSE)**.

> **Penafian Hukum**: *Sikat Video!* dibuat semata-mata untuk tujuan edukasi dan penggunaan pribadi. Aplikasi ini tidak berafiliasi dengan TikTok, Instagram, Meta, YouTube, Google, Twitter/X, Pinterest, atau platform pihak ketiga mana pun. Hak cipta konten sepenuhnya merupakan milik masing-masing kreator asli.
