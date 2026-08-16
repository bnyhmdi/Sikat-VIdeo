import React from 'react';
import { 
  Sparkles, 
  Zap, 
  ShieldCheck, 
  Smartphone, 
  Layers, 
  CheckCircle, 
  EyeOff, 
  Flame 
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { useInView } from '../utils/useInView';

export default function FeaturesGrid() {
  const [sectionRef, isInView] = useInView({ threshold: 0.1 });

  const features = [
    {
      title: "Tanpa Watermark",
      desc: "Video bersih total tanpa logo TikTok, IG, atau watermark yang mengganggu pemandangan.",
      icon: Sparkles,
      color: "bg-[#FFDE00]",
      badge: "BERSIH 100%"
    },
    {
      title: "Kecepatan Gila!",
      desc: "Infrastruktur server turbo berkecepatan tinggi, download selesai dalam hitungan detik.",
      icon: Zap,
      color: "bg-[#00D1FF]",
      badge: "SUPER CEPAT"
    },
    {
      title: "Multi-Format MP4 & MP3",
      desc: "Simpan video Full HD 1080p, 480p, atau ekstrak file lagu audio MP3 HQ 320kbps.",
      icon: Layers,
      color: "bg-[#FF5C5C]",
      textColor: "text-white",
      badge: "MP4 & MP3"
    },
    {
      title: "100% Gratis Tanpa Login",
      desc: "Langsung pakai tanpa install aplikasi, tanpa register akun, dan unlimited tanpa batas.",
      icon: CheckCircle,
      color: "bg-[#00E599]",
      badge: "UNLIMITED"
    },
    {
      title: "Privasi Aman Tanpa Log",
      desc: "Kami tidak menyimpan riwayat unduhan di server. Privasi kamu terjamin 100% aman.",
      icon: EyeOff,
      color: "bg-white",
      badge: "AMAN"
    },
    {
      title: "Cocok di Semua Gadget",
      desc: "Kompatibel di HP Android, iPhone (iOS Safari), Tablet, Mac, Linux, & PC desktop.",
      icon: Smartphone,
      color: "bg-[#FFE5E5]",
      badge: "RESPONSIF"
    }
  ];

  return (
    <section 
      ref={sectionRef}
      id="features-section" 
      className="sticky top-[64px] sm:top-[78px] z-40 w-full min-h-[calc(100vh-64px)] sm:min-h-[calc(100vh-78px)] bg-[#FFFBEB] border-t-[5px] border-black stack-shadow flex flex-col justify-center items-center py-5 sm:py-8 md:py-12 px-3 sm:px-6 md:px-8 relative overflow-hidden"
    >
      {/* Background Dots Pattern */}
      <div className="absolute inset-0 bg-dots-pattern opacity-40 pointer-events-none z-0" />
      
      <div className="max-w-[1280px] w-full relative z-10">
        {/* Title */}
        <div className={`text-center mb-3 sm:mb-6 md:mb-8 ${isInView ? 'scroll-title-visible' : 'scroll-title-hidden'}`}>
          <span className="bg-[#FF5C5C] text-white px-2.5 sm:px-3.5 py-0.5 sm:py-1 font-['Space_Grotesk'] text-[10px] sm:text-xs font-black uppercase neo-border-sm rotate-2 inline-block mb-1 sm:mb-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            🔥 FITUR UNGGULAN
          </span>
          <h2 className="font-['Space_Grotesk'] text-lg sm:text-2xl md:text-4xl font-black uppercase text-black">
            KENAPA HARUS <span className="bg-[#FFDE00] px-1.5 sm:px-2 py-0.5 neo-border-sm inline-block -rotate-1">SIKAT VIDEO?</span>
          </h2>
          <p className="mt-1 font-bold text-gray-700 max-w-xl mx-auto text-[11px] sm:text-xs md:text-sm hidden xs:block">
            Dirancang untuk kecepatan, kemudahan, dan kualitas download tanpa kompromi.
          </p>
        </div>

        {/* Grid of features (Compact 2-col on mobile, 3-col on desktop - 100% Fits Screen) */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3.5 md:gap-5">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                onMouseEnter={() => sounds.playPop(400 + idx * 50)}
                style={{ transitionDelay: `${idx * 45}ms` }}
                className={`bg-white neo-border neo-shadow-sm sm:neo-shadow p-2.5 sm:p-4 md:p-5 relative group transition-all duration-300 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between ${
                  isInView ? 'scroll-item-visible' : 'scroll-item-hidden'
                }`}
              >
                {/* Badge sticker */}
                <div className="absolute -top-2.5 right-2 sm:right-4 bg-black text-white px-1.5 sm:px-2.5 py-0.2 sm:py-0.5 font-['Space_Grotesk'] font-black text-[9px] sm:text-[10px] uppercase rounded shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,0.3)]">
                  {feat.badge}
                </div>

                <div>
                  <div className={`w-7 h-7 sm:w-10 sm:h-10 ${feat.color} neo-border-sm flex items-center justify-center neo-shadow-xs mb-1.5 sm:mb-3 group-hover:rotate-6 transition-transform`}>
                    <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${feat.textColor || 'text-black'} stroke-[2.5]`} />
                  </div>

                  <h3 className="font-['Space_Grotesk'] text-xs sm:text-base md:text-lg font-black uppercase text-black mb-1 leading-tight">
                    {feat.title}
                  </h3>

                  <p className="text-[10px] sm:text-xs md:text-sm font-bold text-gray-700 leading-tight sm:leading-relaxed mb-1.5 sm:mb-3 line-clamp-2 sm:line-clamp-3">
                    {feat.desc}
                  </p>
                </div>

                <div className="mt-1.5 sm:mt-3 pt-1.5 sm:pt-2.5 border-t border-black/10 flex items-center justify-between text-[10px] sm:text-xs font-['Space_Grotesk'] font-black text-black">
                  <span>AKTIF &amp; SIAP</span>
                  <span className="text-[#00E599] text-xs sm:text-sm">●</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
