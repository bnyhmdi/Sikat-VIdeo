import React, { useState } from 'react';
import { Volume2, VolumeX, History, HelpCircle, Heart, Zap, Sparkles, Smartphone } from 'lucide-react';
import { sounds } from '../utils/audio';

export default function Navbar({
  onOpenGuide,
  onOpenDonate,
  onOpenHistory,
  historyCount = 0,
  isMuted,
  onToggleSound,
  onScrollToPlatforms,
  onInstallPwa
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="w-full border-b-[4px] sm:border-b-[5px] border-black bg-[#f9f9f9] shadow-[0_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[0_6px_0px_0px_rgba(0,0,0,1)] sticky top-0 z-[999] transition-colors reveal-nav">
      <div className="flex justify-between items-center w-full px-3 sm:px-6 md:px-8 py-2 sm:py-3 max-w-[1440px] mx-auto h-[64px] sm:h-[78px]">
        
        {/* Brand Logo */}
        <a 
          href="#" 
          onClick={() => { sounds.playBoing(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="flex items-center gap-2 group cursor-pointer select-none shrink-0"
        >
          <div className="w-9 h-9 sm:w-11 sm:h-11 bg-[#FFDE00] neo-border flex items-center justify-center neo-shadow-sm group-hover:rotate-12 transition-transform duration-200 overflow-hidden p-0.5 sm:p-1">
            <img src="/favicon.png" alt="Sikat Video Logo" className="w-full h-full object-contain rounded" />
          </div>
          <div className="flex flex-col">
            <div className="font-['Space_Grotesk'] text-xl sm:text-2xl md:text-3xl font-black text-black uppercase tracking-tighter flex items-center gap-1.5 leading-none">
              SIKAT VIDEO!
              <span className="text-[10px] bg-[#FF5C5C] text-white px-1.5 py-0.5 neo-border-sm rotate-6 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold hidden sm:inline-block">
                GAS POL!
              </span>
            </div>
            <span className="text-[10px] sm:text-[11px] font-bold text-[#7d775f] tracking-wide hidden sm:block">
              Downloader Tanpa Watermark
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-4">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              sounds.playClick();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-black font-extrabold px-3 py-1.5 border-b-[4px] border-[#FFDE00] hover:text-[#6d5e00] transition-colors"
          >
            Home
          </a>

          <button
            onClick={() => {
              sounds.playClick();
              onScrollToPlatforms();
            }}
            className="bg-white neo-border px-3.5 py-1.5 font-bold text-sm text-black neo-btn flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-[#FF5C5C]" />
            Platform
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onOpenGuide();
            }}
            className="bg-white neo-border px-3.5 py-1.5 font-bold text-sm text-black neo-btn flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4 text-[#00D1FF]" />
            Panduan
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onOpenHistory();
            }}
            className="bg-white neo-border px-3.5 py-1.5 font-bold text-sm text-black neo-btn flex items-center gap-1.5 relative"
          >
            <History className="w-4 h-4 text-[#6d5e00]" />
            <span>Riwayat</span>
            {historyCount > 0 && (
              <span className="bg-[#FF5C5C] text-white text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center neo-border-sm -mr-1 animate-pulse">
                {historyCount}
              </span>
            )}
          </button>
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Sound FX Toggle Button */}
          <button
            onClick={() => {
              onToggleSound();
            }}
            title={isMuted ? "Aktifkan Efek Suara" : "Matikan Suara"}
            className={`w-8.5 h-8.5 sm:w-10 sm:h-10 neo-border-sm sm:neo-border flex items-center justify-center neo-btn transition-colors ${
              isMuted ? 'bg-gray-200 text-gray-500' : 'bg-[#00D1FF] text-black'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" />}
          </button>

          {/* History Button on Mobile */}
          <button
            onClick={() => {
              sounds.playClick();
              onOpenHistory();
            }}
            className="lg:hidden w-8.5 h-8.5 sm:w-10 sm:h-10 bg-white neo-border-sm sm:neo-border flex items-center justify-center neo-btn relative"
            title="Riwayat Unduhan"
          >
            <History className="w-4 h-4 sm:w-5 sm:h-5" />
            {historyCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#FF5C5C] text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center neo-border-sm">
                {historyCount}
              </span>
            )}
          </button>

          {/* Install PWA Button */}
          <button
            onClick={() => {
              sounds.playPop();
              if (onInstallPwa) onInstallPwa();
            }}
            className="hidden sm:flex neo-border bg-[#00E599] px-3 md:px-4 py-2 font-['Space_Grotesk'] text-xs md:text-sm font-black uppercase text-black neo-shadow-sm neo-btn items-center gap-1.5 hover:bg-[#5affc2]"
            title="Install Sikat Video! ke Layar Utama"
          >
            <Smartphone className="w-4 h-4 text-black stroke-[2.5]" />
            <span>Install App</span>
          </button>

          {/* Donate CTA */}
          <button
            onClick={() => {
              sounds.playBoing();
              onOpenDonate();
            }}
            className="neo-border-sm sm:neo-border bg-[#FFDE00] px-2.5 sm:px-4 md:px-5 py-1.5 sm:py-2 font-['Space_Grotesk'] text-xs sm:text-sm md:text-base font-black uppercase neo-shadow-xs sm:neo-shadow-sm neo-btn flex items-center gap-1 sm:gap-1.5 hover:bg-[#ffe643]"
          >
            <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FF5C5C] fill-[#FF5C5C] animate-bounce" />
            <span className="hidden sm:inline">Traktir</span> Kopi
          </button>
        </div>
      </div>
    </header>
  );
}
