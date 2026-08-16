import React from 'react';
import { 
  Copy, 
  ArrowDownCircle, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight, 
  Share2, 
  Clipboard, 
  Download, 
  Zap, 
  Flame, 
  Rocket,
  ShieldCheck
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { useInView } from '../utils/useInView';

export default function StepGuide({ onTryNow }) {
  const [sectionRef, isInView] = useInView({ threshold: 0.1 });

  const steps = [
    {
      num: "01",
      badgeColor: "bg-[#FF5C5C]",
      numColor: "text-white",
      title: "Salin Link Video",
      desc: "Buka TikTok, IG, YouTube, atau FB, pilih video yang kamu suka, klik ikon 'Share' lalu pilih 'Salin Tautan'.",
      icon: Share2,
      preview: {
        tag: "APLIKASI MEDSOS",
        action: "Share ➔ Salin Tautan",
        bg: "bg-[#FFF0F0]",
        border: "border-red-300"
      },
      rotation: "rotate-0 sm:-rotate-1"
    },
    {
      num: "02",
      badgeColor: "bg-[#FFDE00]",
      numColor: "text-black",
      title: "Tempel di Kolom",
      desc: "Kembali ke Sikat Video!, paste tautan di kolom input atau klik tombol kuning 'TEMPEL' untuk isi otomatis.",
      icon: Clipboard,
      preview: {
        tag: "SIKAT VIDEO",
        action: "Paste URL ➔ Klik TEMPEL",
        bg: "bg-[#FFFDEB]",
        border: "border-amber-300"
      },
      rotation: "rotate-0 sm:rotate-1"
    },
    {
      num: "03",
      badgeColor: "bg-[#00E599]",
      numColor: "text-black",
      title: "Sikat & Simpan!",
      desc: "Klik tombol raksasa 'SIKAT!', pilih format resolusi (Full HD 1080p, No WM, atau MP3), langsung tersimpan di galeri!",
      icon: Download,
      preview: {
        tag: "HASIL DOWNLOAD",
        action: "1080p HD No WM Selesai!",
        bg: "bg-[#E8FBE8]",
        border: "border-emerald-300"
      },
      rotation: "rotate-0 sm:-rotate-1"
    }
  ];

  const handleScrollToTop = () => {
    sounds.playBoing();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section 
      ref={sectionRef}
      id="steps-section" 
      className="sticky top-[64px] sm:top-[78px] z-30 w-full min-h-[calc(100vh-64px)] sm:min-h-[calc(100vh-78px)] bg-[#E9DEFF] border-t-[5px] border-black stack-shadow flex flex-col justify-center items-center py-5 sm:py-8 md:py-12 px-3 sm:px-6 md:px-8 relative overflow-hidden"
    >
      {/* Hatch Pattern Overlay */}
      <div className="absolute inset-0 bg-hatch opacity-25 pointer-events-none z-0" />

      {/* Floating Animated Geometric Badges & Stickers */}
      <div className="absolute top-10 right-8 md:right-16 bg-[#FFDE00] text-black px-3.5 py-1.5 font-['Space_Grotesk'] font-black text-xs md:text-sm neo-border neo-shadow rotate-6 z-10 hidden sm:flex items-center gap-1.5 animate-float1">
        <Rocket className="w-4 h-4 text-black" />
        <span>PROSES KILAT &lt; 3 DETIK!</span>
      </div>

      <div className="absolute bottom-10 left-6 md:left-14 bg-white text-black px-3 py-1 font-['Space_Grotesk'] font-black text-xs neo-border neo-shadow -rotate-6 z-10 hidden sm:flex items-center gap-1.5 animate-float2">
        <Flame className="w-4 h-4 text-red-500 fill-red-500" />
        <span>100% BEBAS WATERMARK</span>
      </div>

      <div className="absolute top-12 left-8 bg-[#FF5C5C] text-white px-3 py-1 font-['Space_Grotesk'] font-black text-xs neo-border neo-shadow rotate-12 z-10 hidden lg:flex items-center gap-1.5 animate-float3">
        <ShieldCheck className="w-4 h-4 text-white" />
        <span>TANPA LOGIN / REGISTRASI</span>
      </div>

      <div className="max-w-[1280px] w-full relative z-10 flex flex-col items-center">

        {/* Section Headline */}
        <div className={`relative z-10 mb-3 sm:mb-6 md:mb-8 text-center ${isInView ? 'scroll-title-visible' : 'scroll-title-hidden'}`}>
          <div className="inline-flex items-center gap-1.5 bg-[#FFDE00] text-black px-2.5 sm:px-3.5 py-0.5 sm:py-1 font-['Space_Grotesk'] text-[10px] sm:text-xs font-black uppercase neo-border-sm rotate-[-1deg] mb-1.5 sm:mb-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <Zap className="w-3 sm:w-3.5 h-3 sm:h-3.5 fill-black" />
            <span>PANDUAN PRAKTIS CEPAT</span>
          </div>
          <br />
          <h2 className="font-['Space_Grotesk'] text-xl sm:text-3xl md:text-5xl font-black uppercase bg-white inline-block px-3 sm:px-5 py-1 sm:py-2 neo-border -rotate-1 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-black">
            GAMPANG BANGET!
          </h2>
          <p className="mt-1 sm:mt-2 font-['Space_Grotesk'] text-xs sm:text-sm md:text-base font-black text-black max-w-xl mx-auto hidden xs:block">
            Cuma butuh 3 langkah singkat buat ambil video apa aja tanpa watermark:
          </p>
        </div>

        {/* 3 Step Cards Grid with Flow Indicators */}
        <div className="grid md:grid-cols-3 gap-2 sm:gap-4 md:gap-6 w-full max-w-5xl relative z-10">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                onMouseEnter={() => sounds.playPop(350 + idx * 100)}
                style={{ transitionDelay: `${idx * 60}ms` }}
                className={`bg-white neo-border p-2.5 sm:p-4 md:p-5 relative group transition-all duration-300 hover:-translate-y-1 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${step.rotation} hover:rotate-0 hover:z-30 cursor-default flex flex-col justify-between ${
                  isInView ? 'scroll-item-visible' : 'scroll-item-hidden'
                }`}
              >
                {/* Giant Step Number Badge */}
                <div 
                  className={`absolute -top-2.5 sm:-top-3.5 -left-2 sm:-left-3.5 w-7 h-7 sm:w-11 sm:h-11 ${step.badgeColor} ${step.numColor} neo-border flex items-center justify-center font-['Space_Grotesk'] text-sm sm:text-2xl font-black z-20 -rotate-12 group-hover:rotate-0 transition-transform neo-shadow-xs`}
                >
                  {step.num}
                </div>

                <div>
                  {/* Step Title Header */}
                  <div className="flex items-center justify-between mb-1 sm:mb-2.5 mt-0 pl-2.5 sm:pl-4">
                    <h3 className="font-['Space_Grotesk'] text-xs sm:text-lg md:text-xl font-black uppercase text-black">
                      {step.title}
                    </h3>
                    <div className="w-5 h-5 sm:w-8 sm:h-8 bg-gray-100 neo-border-sm rounded-full flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-transform">
                      <Icon className="w-3 h-3 sm:w-4.5 sm:h-4.5 text-black stroke-[2.5]" />
                    </div>
                  </div>

                  {/* Step Description */}
                  <p className="text-[10px] sm:text-xs md:text-sm font-bold text-gray-800 leading-tight sm:leading-relaxed mb-1 sm:mb-3.5">
                    {step.desc}
                  </p>
                </div>

                {/* Visual Mini Mockup Preview Box (Shown on Tablet & Desktop) */}
                <div className="hidden sm:block">
                  <div className={`p-1.5 sm:p-2.5 rounded neo-border-sm ${step.preview.bg} border sm:border-2 mb-1 sm:mb-2`}>
                    <div className="text-[9px] sm:text-[10px] font-['Space_Grotesk'] font-black uppercase text-gray-500 mb-0.5">
                      {step.preview.tag}
                    </div>
                    <div className="text-[10px] sm:text-xs font-['Space_Grotesk'] font-black text-black flex items-center justify-between">
                      <span>{step.preview.action}</span>
                    </div>
                  </div>

                  <div className="pt-1.5 border-t border-dashed border-gray-300 flex items-center gap-1.5 text-[9px] sm:text-[10px] font-['Space_Grotesk'] font-black text-gray-600">
                    <Sparkles className="w-3 h-3 text-[#FFDE00] fill-current" />
                    <span>100% Otomatis &amp; Resolusi Asli HD</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Fast Action Banner (Shown on Tablet & Desktop) */}
        <div className={`hidden sm:flex mt-4 md:mt-8 w-full max-w-2xl bg-white p-3 md:p-4 neo-border neo-shadow flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left ${isInView ? 'scroll-item-visible' : 'scroll-item-hidden'}`}>
          <div>
            <div className="font-['Space_Grotesk'] font-black text-sm md:text-base text-black">
              Sudah punya link video favoritmu?
            </div>
            <div className="text-xs font-bold text-gray-600">
              Langsung tempel tautan di atas dan sikat sekarang juga!
            </div>
          </div>

          <button
            type="button"
            onClick={handleScrollToTop}
            className="px-4 py-2 bg-[#FFDE00] hover:bg-[#FFE600] text-black font-['Space_Grotesk'] text-xs md:text-sm font-black uppercase neo-border neo-shadow-sm flex items-center gap-1.5 transition-transform hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>COBA SIKAT SEKARANG</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </section>
  );
}
