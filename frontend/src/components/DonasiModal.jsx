import React, { useState } from 'react';
import { 
  X, 
  Heart, 
  Coffee, 
  Download, 
  Sparkles, 
  Flame, 
  Smartphone,
  CheckCircle2,
  PartyPopper
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds } from '../utils/audio';

export default function DonasiModal({ isOpen, onClose, onShowToast }) {
  const [isCelebrated, setIsCelebrated] = useState(false);

  if (!isOpen) return null;

  const handleCelebration = () => {
    sounds.playSuccess();
    setIsCelebrated(true);
    try {
      confetti({
        particleCount: 160,
        spread: 90,
        origin: { y: 0.55 },
        colors: ['#FFDE00', '#FF5C5C', '#00D1FF', '#00E599', '#A855F7', '#000000']
      });
    } catch (e) {
      console.log(e);
    }
    if (onShowToast) onShowToast('Gokil! Makasih banyak atas dukungannya bro/sis! Respect! 🔥☕');
  };

  const paymentMethods = [
    'GoPay', 'OVO', 'DANA', 'ShopeePay', 'BCA', 'Mandiri', 'BRI', 'BNI', 'Semua Bank'
  ];

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in-up">
      
      {/* Modal Container */}
      <div className="bg-white neo-border-thick neo-shadow-xl w-full max-w-md max-h-[92vh] overflow-y-auto relative p-5 sm:p-6 rotate-[-0.5deg] custom-scrollbar">
        
        {/* Floating Close Button */}
        <button
          onClick={() => {
            sounds.playPop(300);
            onClose();
          }}
          className="absolute top-3.5 right-3.5 w-9 h-9 sm:w-10 sm:h-10 bg-[#FF5C5C] text-white neo-border flex items-center justify-center neo-btn rounded-md z-20 hover:bg-[#ff3333] transition-colors"
          title="Tutup"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6 stroke-[3]" />
        </button>

        {/* Modal Top Header */}
        <div className="mb-4 text-center pr-8 sm:pr-0">
          <span className="bg-[#FFDE00] text-black px-3 py-1 font-['Space_Grotesk'] font-black text-xs uppercase neo-border-sm rotate-[-1deg] inline-flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] mb-2">
            <Coffee className="w-3.5 h-3.5 text-black" />
            TRAKTIR KOPI DEVELOPER
          </span>

          <h2 className="font-['Space_Grotesk'] text-2xl sm:text-3xl font-black uppercase text-black tracking-tight leading-tight">
            SUPPORT SERVER &amp; KOPI ☕
          </h2>
          
          <p className="text-xs sm:text-sm font-bold text-gray-700 mt-1 max-w-sm mx-auto leading-relaxed">
            Scan QRIS di bawah menggunakan aplikasi e-wallet atau mobile banking favorit kamu!
          </p>
        </div>

        {/* Main QRIS Display Card */}
        <div className="bg-[#FFFDF0] p-4 sm:p-5 neo-border neo-shadow-sm mb-4 flex flex-col items-center text-center relative">
          
          {/* Header Strip inside Card */}
          <div className="w-full bg-black text-white py-1.5 px-3 neo-border-sm mb-3 flex items-center justify-between">
            <span className="font-['Space_Grotesk'] font-black text-xs tracking-wider text-[#00E599] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#00E599] animate-pulse inline-block" />
              QRIS RESMI
            </span>
            <span className="font-['Space_Grotesk'] text-[11px] font-bold text-gray-300">
              SATU QR UNTUK SEMUA
            </span>
          </div>

          {/* QR Code Container with High Contrast & Scanner Corners */}
          <div className="bg-white p-3.5 neo-border-thick shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-3 relative group w-full max-w-[250px] aspect-square flex items-center justify-center">
            
            {/* Scanner Corner Accents */}
            <div className="absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-black pointer-events-none" />
            <div className="absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-black pointer-events-none" />
            <div className="absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-black pointer-events-none" />
            <div className="absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-black pointer-events-none" />

            <img 
              src="/qris_januarc_store.png" 
              alt="QRIS Pembayaran"
              className="w-full h-full object-contain"
            />
          </div>

          {/* Supported Payment Badges */}
          <div className="w-full pt-1">
            <div className="text-[10px] font-['Space_Grotesk'] font-black uppercase text-gray-500 mb-1.5">
              MENDUKUNG SEMUA PEMBAYARAN:
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1">
              {paymentMethods.map((pm, idx) => (
                <span 
                  key={idx}
                  className="bg-white text-black px-2 py-0.5 neo-border-sm text-[10px] font-['Space_Grotesk'] font-bold"
                >
                  {pm}
                </span>
              ))}
            </div>
          </div>

        </div>

        {/* Gaul & Cool Thank You Note */}
        <div className="bg-[#00D1FF]/15 border-2 border-black p-3.5 mb-4 relative neo-shadow-sm rotate-0.5">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#FFDE00] neo-border flex items-center justify-center shrink-0 mt-0.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <Flame className="w-4 h-4 text-black fill-black" />
            </div>
            <div className="text-left text-xs font-bold text-black leading-relaxed">
              <div className="font-['Space_Grotesk'] font-black text-sm mb-0.5 flex items-center gap-1">
                <span>THANKS A LOT, BRO &amp; SIS! 🔥🤙</span>
              </div>
              <p>
                Gokil banget lu udah mau support! Tiap traktiran kopi atau recehan dari lu langsung dipake buat sewa server biar <b>SIKAT VIDEO!</b> tetap ngebut, bebas watermark, &amp; selalu gratis selamanya. <i>Big respect!</i> ☕🚀
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <a
            href="/qris_januarc_store.png"
            download="QRIS_SikatVideo.png"
            onClick={() => sounds.playPop()}
            className="w-full sm:w-auto flex-1 py-3 px-3 bg-white hover:bg-gray-100 neo-border font-['Space_Grotesk'] text-xs font-black uppercase text-black neo-btn flex items-center justify-center gap-1.5 text-center"
          >
            <Download className="w-4 h-4" />
            <span>Simpan QRIS</span>
          </a>

          <button
            onClick={handleCelebration}
            className="w-full sm:flex-1 py-3 px-3 bg-[#00E599] hover:bg-[#52ffbe] neo-border neo-shadow font-['Space_Grotesk'] text-xs font-black uppercase text-black neo-btn flex items-center justify-center gap-1.5"
          >
            {isCelebrated ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-black stroke-[2.5]" />
                <span>MAKASIH BANYAK! 🎉</span>
              </>
            ) : (
              <>
                <PartyPopper className="w-4 h-4 text-black" />
                <span>SUDAH TRANSFER! 🚀</span>
              </>
            )}
          </button>
        </div>

      </div>

    </div>
  );
}
