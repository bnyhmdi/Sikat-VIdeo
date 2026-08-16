import React from 'react';
import { Heart, Sparkles, ShieldCheck, Mail } from 'lucide-react';
import { sounds } from '../utils/audio';
import { useInView } from '../utils/useInView';

export default function Footer({ onOpenGuide, onOpenDonate }) {
  const [aboutRef, isAboutInView] = useInView({ threshold: 0.12 });
  const [footerRef, isFooterInView] = useInView({ threshold: 0.15 });

  const word1 = "JANUARC".split("");
  const word2 = "PROJECT".split("");
  const animClasses = ['animate-letter-1', 'animate-letter-2', 'animate-letter-3'];
  const delayMap = [
    '0.1s', '0.8s', '1.4s', '0.3s', '1.9s', '0.6s', '1.2s',
    '1.5s', '0.4s', '1.0s', '0.2s', '1.7s', '0.7s', '1.3s'
  ];

  return (
    <>
      {/* Tentang Kami Section (Stacked Layer 6) */}
      <section 
        ref={aboutRef}
        id="about-section" 
        className="sticky top-[64px] sm:top-[78px] z-60 w-full min-h-[calc(100vh-64px)] sm:min-h-[calc(100vh-78px)] bg-[#ffb3af] border-t-[5px] border-black stack-shadow flex flex-col items-center justify-center px-3 sm:px-6 md:px-8 py-8 sm:py-12 md:py-16 overflow-hidden relative"
      >
        {/* Floating Geometric Elements */}
        <div className="absolute top-8 left-8 w-16 h-16 bg-[#00D1FF] neo-border neo-shadow rotate-12 pointer-events-none hidden sm:block animate-float1" />
        <div className="absolute bottom-12 right-12 w-16 h-16 bg-[#FFDE00] rounded-full neo-border neo-shadow -rotate-12 pointer-events-none hidden sm:block animate-float2" />
        <div className="absolute top-1/2 right-[10%] w-12 h-12 bg-white neo-border neo-shadow rotate-45 pointer-events-none hidden md:block animate-float3" />
        <div className="absolute bottom-1/4 left-[8%] w-10 h-10 bg-[#FF5C5C] rounded-full neo-border neo-shadow pointer-events-none hidden md:block animate-float1" />

        {/* Central Card with smooth pop-in entrance */}
        <div className={`relative z-10 max-w-3xl w-full bg-white p-4 sm:p-6 md:p-10 neo-border neo-shadow-lg sm:neo-shadow-xl -rotate-1 flex flex-col items-center ${isAboutInView ? 'scroll-item-visible' : 'scroll-item-hidden'}`}>
          
          <h2 className="font-['Space_Grotesk'] text-xl sm:text-2xl md:text-4xl font-black uppercase mb-3 sm:mb-4 text-center bg-[#00D1FF] inline-block px-4 sm:px-6 py-1.5 sm:py-2 neo-border neo-shadow -translate-y-8 sm:-translate-y-10 md:-translate-y-12 rotate-2">
            SIAPA KAMI?
          </h2>

          <p className="font-['Plus_Jakarta_Sans'] text-xs sm:text-base md:text-xl font-bold text-center leading-relaxed text-black -mt-3 sm:-mt-4 mb-3 sm:mb-4">
            <span className="bg-[#FFDE00] px-1.5 sm:px-2 py-0.5 neo-border-sm">SIKAT VIDEO!</span> adalah solusi downloader video paling gila dan tercepat di jagat maya. Kami hadir untuk memudahkan kamu mengambil konten favorit dari TikTok, IG, hingga YouTube tanpa ribet, tanpa watermark, dan 100% gratis.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 mt-1 sm:mt-2">
            <div className="bg-[#f3f3f3] px-2.5 sm:px-3.5 py-1 sm:py-1.5 neo-border font-['Space_Grotesk'] font-bold text-[11px] sm:text-xs md:text-sm flex items-center gap-1.5 sm:gap-2">
              <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
              <span>100% Tanpa Tracking Iklan Jahat</span>
            </div>
          </div>

        </div>
      </section>

      {/* Giant Footer (Stacked Layer 7) */}
      <footer 
        ref={footerRef}
        id="footer-section" 
        className="relative z-70 w-full min-h-[calc(100vh-64px)] sm:min-h-[calc(100vh-78px)] bg-white border-t-[6px] border-black stack-shadow-lg flex flex-col items-center justify-center py-10 sm:py-16 md:py-24 px-3 sm:px-6 md:px-8 text-center overflow-hidden"
      >
        {/* Grid pattern background */}
        <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />

        {/* Massive Brand Name with Pop-In Entrance + Abstract Per-Letter Kaku Motion */}
        <div className={`mb-8 relative z-10 select-none ${isFooterInView ? 'scroll-title-visible' : 'scroll-title-hidden'}`}>
          <div 
            className="font-['Space_Grotesk'] text-5xl sm:text-7xl md:text-9xl font-black text-black uppercase tracking-tighter leading-none cursor-default inline-block"
            style={{ textShadow: '4px 4px 0 #00D1FF, 8px 8px 0 #FFDE00, 12px 12px 0 #1b1b1b' }}
          >
            {/* Word 1: JANUARC */}
            <div className="inline-block whitespace-nowrap">
              {word1.map((char, i) => (
                <span
                  key={i}
                  onMouseEnter={() => sounds.playPop(450 + i * 40)}
                  style={{ animationDelay: delayMap[i] }}
                  className={`${animClasses[i % animClasses.length]} inline-block hover:text-[#FF5C5C] transition-colors`}
                >
                  {char}
                </span>
              ))}
            </div>

            <br />

            {/* Word 2: PROJECT */}
            <div className="inline-block whitespace-nowrap">
              {word2.map((char, i) => {
                const totalIdx = word1.length + i;
                return (
                  <span
                    key={i}
                    onMouseEnter={() => sounds.playPop(550 + i * 40)}
                    style={{ animationDelay: delayMap[totalIdx % delayMap.length] }}
                    className={`${animClasses[(i + 1) % animClasses.length]} inline-block hover:text-[#00D1FF] transition-colors`}
                  >
                    {char}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Navigation Buttons with sequential pop */}
        <nav className="flex flex-wrap justify-center gap-3 md:gap-4 mb-10 relative z-10">
          <button
            onClick={() => {
              sounds.playClick();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            style={{ transitionDelay: '100ms' }}
            className={`bg-[#FFDE00] px-5 py-2.5 neo-border font-['Space_Grotesk'] font-black uppercase neo-btn hover:bg-white text-sm md:text-base cursor-pointer ${isFooterInView ? 'scroll-item-visible' : 'scroll-item-hidden'}`}
          >
            Kembali ke Atas ↑
          </button>

          <button
            onClick={() => {
              sounds.playClick();
              onOpenGuide();
            }}
            style={{ transitionDelay: '200ms' }}
            className={`bg-[#00D1FF] px-5 py-2.5 neo-border font-['Space_Grotesk'] font-black uppercase neo-btn hover:bg-white text-sm md:text-base cursor-pointer ${isFooterInView ? 'scroll-item-visible' : 'scroll-item-hidden'}`}
          >
            Panduan Lengkap
          </button>

          <button
            onClick={() => {
              sounds.playBoing();
              onOpenDonate();
            }}
            style={{ transitionDelay: '300ms' }}
            className={`bg-[#FF5C5C] text-white px-5 py-2.5 neo-border font-['Space_Grotesk'] font-black uppercase neo-btn hover:bg-white hover:text-black text-sm md:text-base flex items-center gap-1.5 cursor-pointer ${isFooterInView ? 'scroll-item-visible' : 'scroll-item-hidden'}`}
          >
            <Heart className="w-4 h-4 fill-current" />
            Traktir Kopi
          </button>
        </nav>

        {/* Hubungi Pengembang - Direct Mailto */}
        <a 
          href="mailto:januarcproject@gmail.com?subject=Tanya%20SikatVideo&body=Halo%20Januarc%20Project,%0A%0A"
          onClick={() => sounds.playClick()}
          style={{ transitionDelay: '400ms' }}
          className={`bg-white hover:bg-[#FFDE00] px-6 py-2.5 neo-border neo-shadow neo-btn relative z-10 font-['Space_Grotesk'] text-sm md:text-base font-bold text-black rotate-[-0.5deg] inline-flex items-center gap-2 cursor-pointer transition-all ${isFooterInView ? 'scroll-item-visible' : 'scroll-item-hidden'}`}
          title="Kirim Email ke Pengembang (januarcproject@gmail.com)"
        >
          <Mail className="w-4 h-4 text-black" />
          <span>Hubungi Pengembang</span>
        </a>

      </footer>
    </>
  );
}
