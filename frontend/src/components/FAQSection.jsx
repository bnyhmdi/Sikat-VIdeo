import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Sparkles } from 'lucide-react';
import { sounds } from '../utils/audio';
import { useInView } from '../utils/useInView';

export default function FAQSection() {
  const [openIdx, setOpenIdx] = useState(0);
  const [sectionRef, isInView] = useInView({ threshold: 0.1 });

  const faqs = [
    {
      q: "Apakah Sikat Video! ini benar-benar gratis selamanya?",
      a: "Ya, 100% GRATIS tanpa biaya tersembunyi, tanpa perlu langganan, dan tanpa batasan kuota download harian."
    },
    {
      q: "Bagaimana cara download video di iPhone / iPad (iOS)?",
      a: "Buka Safari di iPhone/iPad, tempel link di Sikat Video! lalu klik SIKAT. Pilih resolusi dan file tersimpan di aplikasi 'Files' atau Galeri Foto iPhone kamu."
    },
    {
      q: "Apakah video yang diunduh bebas dari watermark TikTok?",
      a: "Tentu saja! Sistem kami otomatis membersihkan watermark tanpa merusak rasio maupun resolusi asli video (Full HD tetap jernih)."
    },
    {
      q: "Bisa untuk download lagu / audio MP3 saja?",
      a: "Bisa banget! Di halaman hasil sikat, pilih opsi 'Audio MP3 HQ (320kbps)' untuk mengunduh lagu atau background sound saja."
    },
    {
      q: "Di mana video tersimpan setelah selesai didownload?",
      a: "Pada Android dan PC, file otomatis tersimpan di folder 'Downloads' atau 'Unduhan' dan langsung muncul di Galeri HP kamu."
    }
  ];

  const handleToggle = (idx) => {
    sounds.playPop(openIdx === idx ? 300 : 500);
    setOpenIdx(openIdx === idx ? -1 : idx);
  };

  return (
    <section 
      ref={sectionRef}
      id="faq-section" 
      className="sticky top-[64px] sm:top-[78px] z-50 w-full min-h-[calc(100vh-64px)] sm:min-h-[calc(100vh-78px)] bg-[#E8FBE8] border-t-[5px] border-black stack-shadow flex flex-col justify-center items-center py-5 sm:py-8 md:py-12 px-3 sm:px-6 md:px-8 relative overflow-hidden"
    >
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none z-0" />
      
      <div className="max-w-3xl w-full relative z-10">
        {/* Title */}
        <div className={`text-center mb-3 sm:mb-5 md:mb-7 ${isInView ? 'scroll-title-visible' : 'scroll-title-hidden'}`}>
          <div className="inline-flex items-center gap-1.5 bg-[#00D1FF] px-2.5 sm:px-3.5 py-0.5 sm:py-1 font-['Space_Grotesk'] text-[10px] sm:text-xs font-black uppercase neo-border-sm rotate-[-1deg] mb-1 sm:mb-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <HelpCircle className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
            <span>TANYA JAWAB</span>
          </div>
          <h2 className="font-['Space_Grotesk'] text-lg sm:text-2xl md:text-4xl font-black uppercase text-black">
            SERING DITANYAKAN (FAQ)
          </h2>
        </div>

        {/* Accordion List (Compact and fits screen) */}
        <div className="space-y-1.5 sm:space-y-2.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                style={{
                  boxShadow: isOpen ? '4px 4px 0px 0px #1b1b1b' : '2px 2px 0px 0px #1b1b1b',
                  transform: isOpen ? 'translateY(-1px)' : undefined,
                  transitionDelay: `${idx * 45}ms`
                }}
                className={`bg-white neo-border transition-all duration-300 ${
                  isInView ? 'scroll-item-visible' : 'scroll-item-hidden'
                }`}
              >
                <button
                  onClick={() => handleToggle(idx)}
                  className="w-full p-2.5 sm:p-3.5 text-left flex items-center justify-between gap-2.5 font-['Space_Grotesk'] text-xs sm:text-base font-black text-black hover:bg-yellow-50/60 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded flex items-center justify-center neo-border-sm text-[10px] sm:text-xs font-black shrink-0 ${
                      isOpen ? 'bg-[#FFDE00]' : 'bg-[#f3f3f3]'
                    }`}>
                      Q{idx + 1}
                    </span>
                    <span className="leading-tight">{faq.q}</span>
                  </span>
                  
                  <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full neo-border-sm flex items-center justify-center shrink-0 transition-transform duration-300 ${
                    isOpen ? 'rotate-180 bg-[#FF5C5C] text-white' : 'bg-white'
                  }`}>
                    <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-3 sm:px-4 pb-2.5 sm:pb-3.5 pt-1 border-t border-dashed border-gray-200">
                    <p className="text-[11px] sm:text-xs md:text-sm font-bold text-gray-800 leading-tight sm:leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
