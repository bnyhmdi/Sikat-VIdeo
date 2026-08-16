import React, { useState } from 'react';
import { X, Smartphone, Monitor, Apple, CheckCircle2, Copy, Download, ExternalLink } from 'lucide-react';
import { sounds } from '../utils/audio';

export default function GuideModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('ios'); // 'ios' | 'android' | 'pc'

  if (!isOpen) return null;

  const handleTab = (tab) => {
    sounds.playPop();
    setActiveTab(tab);
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in-up">
      
      {/* Modal Card */}
      <div className="bg-white neo-border-thick neo-shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative p-6 sm:p-8 rotate-[-0.5deg]">
        
        {/* Close Button */}
        <button
          onClick={() => {
            sounds.playPop(300);
            onClose();
          }}
          className="absolute top-4 right-4 w-10 h-10 bg-[#FF5C5C] text-white neo-border flex items-center justify-center neo-btn rounded"
          title="Tutup Modal"
        >
          <X className="w-6 h-6 stroke-[3]" />
        </button>

        {/* Modal Title */}
        <div className="mb-6 pr-12">
          <span className="bg-[#FFDE00] px-3 py-1 font-['Space_Grotesk'] font-black text-xs uppercase neo-border-sm rotate-2 inline-block mb-2">
            📖 TUTORIAL RESMI
          </span>
          <h2 className="font-['Space_Grotesk'] text-2xl sm:text-3xl font-black uppercase text-black">
            PANDUAN SIKAT VIDEO
          </h2>
          <p className="text-sm font-bold text-gray-700">
            Pilih perangkat yang kamu pakai untuk melihat instruksi cara simpan ke galeri:
          </p>
        </div>

        {/* Device Switcher Tabs */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          <button
            onClick={() => handleTab('ios')}
            className={`py-2.5 px-3 neo-border font-['Space_Grotesk'] text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'ios'
                ? 'bg-[#00D1FF] neo-shadow-sm scale-[1.02]'
                : 'bg-white hover:bg-gray-100'
            }`}
          >
            <Apple className="w-4 h-4" />
            <span>iPhone / iPad</span>
          </button>

          <button
            onClick={() => handleTab('android')}
            className={`py-2.5 px-3 neo-border font-['Space_Grotesk'] text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'android'
                ? 'bg-[#00E599] neo-shadow-sm scale-[1.02]'
                : 'bg-white hover:bg-gray-100'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Android</span>
          </button>

          <button
            onClick={() => handleTab('pc')}
            className={`py-2.5 px-3 neo-border font-['Space_Grotesk'] text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'pc'
                ? 'bg-[#FFDE00] neo-shadow-sm scale-[1.02]'
                : 'bg-white hover:bg-gray-100'
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span>Laptop / PC</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="space-y-4 text-left">
          {activeTab === 'ios' && (
            <div className="space-y-3 bg-[#f9f9f9] p-4 sm:p-5 neo-border">
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded bg-[#00D1FF] text-black font-['Space_Grotesk'] font-black flex items-center justify-center neo-border-sm flex-shrink-0">1</span>
                <p className="text-sm font-bold text-gray-800">
                  Pastikan kamu membuka situs ini menggunakan peramban <strong>Safari</strong> di iOS 13 ke atas.
                </p>
              </div>

              <div className="flex gap-3">
                <span className="w-7 h-7 rounded bg-[#00D1FF] text-black font-['Space_Grotesk'] font-black flex items-center justify-center neo-border-sm flex-shrink-0">2</span>
                <p className="text-sm font-bold text-gray-800">
                  Tempel link video TikTok/IG/YouTube, klik tombol <strong>SIKAT!</strong> dan pilih kualitas video.
                </p>
              </div>

              <div className="flex gap-3">
                <span className="w-7 h-7 rounded bg-[#00D1FF] text-black font-['Space_Grotesk'] font-black flex items-center justify-center neo-border-sm flex-shrink-0">3</span>
                <p className="text-sm font-bold text-gray-800">
                  Saat muncul pop-up Safari bertuliskan <em>"Do you want to download...?"</em>, klik tombol <strong>Download</strong>.
                </p>
              </div>

              <div className="flex gap-3">
                <span className="w-7 h-7 rounded bg-[#00D1FF] text-black font-['Space_Grotesk'] font-black flex items-center justify-center neo-border-sm flex-shrink-0">4</span>
                <p className="text-sm font-bold text-gray-800">
                  Ketuk ikon panah unduhan di pojok kiri atas browser Safari, buka video, lalu klik ikon Share dan pilih <strong>"Save Video"</strong> untuk menyimpannya langsung ke Galeri Foto iPhone.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'android' && (
            <div className="space-y-3 bg-[#f9f9f9] p-4 sm:p-5 neo-border">
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded bg-[#00E599] text-black font-['Space_Grotesk'] font-black flex items-center justify-center neo-border-sm flex-shrink-0">1</span>
                <p className="text-sm font-bold text-gray-800">
                  Buka peramban Google Chrome atau browser bawaan HP Android kamu.
                </p>
              </div>

              <div className="flex gap-3">
                <span className="w-7 h-7 rounded bg-[#00E599] text-black font-['Space_Grotesk'] font-black flex items-center justify-center neo-border-sm flex-shrink-0">2</span>
                <p className="text-sm font-bold text-gray-800">
                  Salin tautan dari aplikasi TikTok/Instagram/Reels, tempel di input atas dan klik <strong>SIKAT!</strong>.
                </p>
              </div>

              <div className="flex gap-3">
                <span className="w-7 h-7 rounded bg-[#00E599] text-black font-['Space_Grotesk'] font-black flex items-center justify-center neo-border-sm flex-shrink-0">3</span>
                <p className="text-sm font-bold text-gray-800">
                  Klik tombol <strong>DOWNLOAD 1080P</strong>. File akan otomatis tersimpan di folder Unduhan dan langsung muncul di Galeri / Google Foto.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'pc' && (
            <div className="space-y-3 bg-[#f9f9f9] p-4 sm:p-5 neo-border">
              <div className="flex gap-3">
                <span className="w-7 h-7 rounded bg-[#FFDE00] text-black font-['Space_Grotesk'] font-black flex items-center justify-center neo-border-sm flex-shrink-0">1</span>
                <p className="text-sm font-bold text-gray-800">
                  Copy link URL video dari address bar browser atau tombol bagikan.
                </p>
              </div>

              <div className="flex gap-3">
                <span className="w-7 h-7 rounded bg-[#FFDE00] text-black font-['Space_Grotesk'] font-black flex items-center justify-center neo-border-sm flex-shrink-0">2</span>
                <p className="text-sm font-bold text-gray-800">
                  Paste ke Sikat Video! lalu pilih format MP4 HD atau MP3 HQ.
                </p>
              </div>

              <div className="flex gap-3">
                <span className="w-7 h-7 rounded bg-[#FFDE00] text-black font-['Space_Grotesk'] font-black flex items-center justify-center neo-border-sm flex-shrink-0">3</span>
                <p className="text-sm font-bold text-gray-800">
                  File MP4/MP3 akan langsung terunduh ke direktori `Downloads` komputer kamu.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Action Footer */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={() => {
              sounds.playPop();
              onClose();
            }}
            className="px-6 py-2.5 bg-[#FFDE00] neo-border font-['Space_Grotesk'] font-black uppercase text-black neo-btn"
          >
            Siap, Paham! 👍
          </button>
        </div>

      </div>

    </div>
  );
}
