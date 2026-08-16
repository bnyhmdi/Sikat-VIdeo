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
      className="sticky top-[78px] z-40 w-full min-h-[calc(100vh-78px)] bg-[#FFFBEB] border-t-[5px] border-black stack-shadow flex flex-col justify-center items-center py-6 md:py-10 px-4 md:px-8 relative"
    >
      {/* Background Dots Pattern */}
      <div className="absolute inset-0 bg-dots-pattern opacity-40 pointer-events-none z-0" />
      
      <div className="max-w-[1280px] w-full relative z-10">
        {/* Title */}
        <div className={`text-center mb-6 md:mb-8 ${isInView ? 'scroll-title-visible' : 'scroll-title-hidden'}`}>
          <span className="bg-[#FF5C5C] text-white px-3.5 py-1 font-['Space_Grotesk'] text-xs font-black uppercase neo-border-sm rotate-2 inline-block mb-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            🔥 FITUR UNGGULAN
          </span>
          <h2 className="font-['Space_Grotesk'] text-2xl sm:text-4xl font-black uppercase text-black">
            KENAPA HARUS <span className="bg-[#FFDE00] px-2 py-0.5 neo-border-sm inline-block -rotate-1">SIKAT VIDEO?</span>
          </h2>
          <p className="mt-1.5 font-bold text-gray-700 max-w-xl mx-auto text-xs md:text-sm">
            Dirancang untuk kecepatan, kemudahan, dan kualitas download tanpa kompromi.
          </p>
        </div>

        {/* Grid of features (Responsive 1-col on mobile, 2 on tablet, 3 on desktop) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                onMouseEnter={() => sounds.playPop(400 + idx * 50)}
                style={{ transitionDelay: `${idx * 60}ms` }}
                className={`bg-white neo-border neo-shadow p-5 md:p-6 relative group transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col justify-between ${
                  isInView ? 'scroll-item-visible' : 'scroll-item-hidden'
                }`}
              >
                {/* Badge sticker */}
                <div className="absolute -top-3 right-4 bg-black text-white px-2.5 py-0.5 font-['Space_Grotesk'] font-black text-[11px] uppercase rounded shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]">
                  {feat.badge}
                </div>

                <div>
                  <div className={`w-11 h-11 sm:w-12 sm:h-12 ${feat.color} neo-border-sm flex items-center justify-center neo-shadow-xs mb-3.5 group-hover:rotate-6 transition-transform`}>
                    <Icon className={`w-5.5 h-5.5 sm:w-6 sm:h-6 ${feat.textColor || 'text-black'} stroke-[2.5]`} />
                  </div>

                  <h3 className="font-['Space_Grotesk'] text-lg sm:text-xl font-black uppercase text-black mb-2 leading-tight">
                    {feat.title}
                  </h3>

                  <p className="text-xs sm:text-sm font-bold text-gray-700 leading-relaxed mb-3">
                    {feat.desc}
                  </p>
                </div>

                <div className="mt-3 pt-3 border-t border-black/10 flex items-center justify-between text-xs font-['Space_Grotesk'] font-black text-black">
                  <span>AKTIF &amp; SIAP PAKAI</span>
                  <span className="text-[#00E599] text-base">●</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
