import React from 'react';
import { 
  Music, 
  Camera, 
  Play, 
  ThumbsUp, 
  Pin, 
  AtSign, 
  Radio, 
  Sparkles,
  ArrowUpRight,
  Send,
  Mail
} from 'lucide-react';
import { PLATFORMS } from '../utils/platforms';
import { sounds } from '../utils/audio';
import { useInView } from '../utils/useInView';

// Custom X / Twitter SVG Icon
const TwitterIcon = ({ className, style }) => (
  <svg viewBox="0 0 24 24" className={className} style={style} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export default function PlatformGrid({ onSelectPlatform }) {
  const [sectionRef, isInView] = useInView({ threshold: 0.1 });

  const platformList = [
    {
      ...PLATFORMS.tiktok,
      icon: Music,
      desc: "Video TikTok tanpa watermark, sound MP3, & cover HD."
    },
    {
      ...PLATFORMS.instagram,
      icon: Camera,
      desc: "Instagram Reels, Post multi-foto, Story, & Highlight."
    },
    {
      ...PLATFORMS.youtube,
      icon: Play,
      desc: "YouTube Shorts, klip video 1080p/4K, & audio MP3."
    },
    {
      ...PLATFORMS.facebook,
      icon: ThumbsUp,
      desc: "Video FB Watch publik, Reels, & video grup HD."
    },
    {
      ...PLATFORMS.pinterest,
      icon: Pin,
      desc: "Video ide estetik, animasi GIF, & foto resolusi penuh."
    },
    {
      ...PLATFORMS.twitter,
      icon: TwitterIcon,
      desc: "Video viral Twitter/X, klip berita, & animasi GIF."
    },
    {
      ...PLATFORMS.threads,
      icon: AtSign,
      desc: "Video percakapan & klip menarik dari Threads IG."
    }
  ];

  const handleCardClick = (platform) => {
    sounds.playBoing();
    onSelectPlatform(platform);
  };

  return (
    <section 
      ref={sectionRef}
      id="platforms-section" 
      className="sticky top-[64px] sm:top-[78px] z-20 w-full min-h-[calc(100vh-64px)] sm:min-h-[calc(100vh-78px)] bg-[#f3f3f3] border-t-[5px] border-black stack-shadow flex flex-col justify-center items-center py-5 sm:py-8 md:py-12 px-3 sm:px-6 md:px-8 relative overflow-hidden"
    >
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-50 pointer-events-none z-0" />
      
      {/* Section Title */}
      <div className={`text-center mb-3 sm:mb-6 md:mb-8 relative z-10 max-w-4xl w-full ${isInView ? 'scroll-title-visible' : 'scroll-title-hidden'}`}>
        <div className="absolute top-1/2 left-0 right-0 h-[4px] bg-black -z-0 hidden md:block" />
        <h2 className="relative z-10 inline-block bg-white px-3.5 sm:px-6 md:px-7 py-1.5 sm:py-2 md:py-2.5 neo-border neo-shadow font-['Space_Grotesk'] text-lg sm:text-2xl md:text-3xl font-black uppercase rotate-[-0.5deg]">
          <span className="text-black">PLATFORM YANG </span>
          <span className="bg-[#FFDE00] px-1.5 sm:px-2 neo-border-sm mx-1 inline-block rotate-1">
            BISA DISIKAT!
          </span>
        </h2>
        <p className="mt-1 font-bold text-gray-700 max-w-xl mx-auto text-[11px] sm:text-xs md:text-sm hidden xs:block">
          Klik salah satu platform di bawah untuk langsung mencoba link demo secara instan:
        </p>
      </div>

      {/* Grid of Platform Cards (Compact 2-col on mobile, 4-col on desktop - 100% Fits Screen) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3.5 md:gap-4 max-w-6xl w-full relative z-10">
        {platformList.map((p, idx) => {
          const Icon = p.icon;
          return (
            <div
              key={p.id}
              onClick={() => handleCardClick(p)}
              style={{ 
                backgroundColor: p.bgCard,
                transitionDelay: `${idx * 45}ms`
              }}
              className={`neo-border neo-shadow-sm sm:neo-shadow p-2.5 sm:p-4 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:rotate-1 relative group ${
                isInView ? 'scroll-item-visible' : 'scroll-item-hidden'
              }`}
            >
              {/* Corner Badge */}
              <div 
                className="absolute -top-2.5 -right-1.5 px-1.5 sm:px-2 py-0.2 sm:py-0.5 font-['Space_Grotesk'] font-black text-[9px] sm:text-[10px] neo-border-sm shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] rotate-3 group-hover:rotate-0 transition-transform"
                style={{ backgroundColor: p.badgeBg, color: p.badgeBg === '#FF5C5C' ? '#ffffff' : '#000000' }}
              >
                {p.badge}
              </div>

              <div>
                {/* Platform Icon & Name */}
                <div className="flex items-center gap-1.5 sm:gap-2.5 mb-1 sm:mb-2.5">
                  <div className="w-7 h-7 sm:w-10 sm:h-10 bg-white neo-border-sm rounded-full flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] group-hover:rotate-12 transition-transform duration-300 shrink-0">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: p.color === '#000000' ? '#1b1b1b' : p.color }} />
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="font-['Space_Grotesk'] text-xs sm:text-base md:text-lg font-black text-black leading-tight truncate">
                      {p.name}
                    </h3>
                    <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-gray-600 hidden sm:inline">
                      Multi-Format
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-[10px] sm:text-xs font-bold text-gray-800 mb-1.5 sm:mb-2.5 leading-tight sm:leading-relaxed line-clamp-2">
                  {p.desc}
                </p>

                {/* Supported tags */}
                <div className="hidden sm:flex flex-wrap gap-1 mb-2.5">
                  {p.supported.slice(0, 2).map((item, i) => (
                    <span 
                      key={i} 
                      className="bg-white/90 neo-border-sm text-[10px] font-['Space_Grotesk'] font-bold px-1.5 py-0.2"
                    >
                      ✓ {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Action */}
              <div className="pt-1.5 sm:pt-2 border-t sm:border-t-2 border-black/15 flex items-center justify-between font-['Space_Grotesk'] text-[10px] sm:text-[11px] font-black uppercase text-black">
                <span>Coba Sikat</span>
                <div className="w-4.5 h-4.5 sm:w-5 sm:h-5 bg-[#FFDE00] neo-border-sm rounded flex items-center justify-center group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                  <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </div>
              </div>

            </div>
          );
        })}

        {/* Bonus Card: Request Platform -> Direct Personal Email */}
        <a 
          href="mailto:januarcproject@gmail.com?subject=Request%20Platform%20Baru%20-%20SikatVideo&body=Halo%20Januarc%20Project,%0A%0ASaya%20ingin%20mengusulkan%20penambahan%20platform%20baru%20di%20SikatVideo:%0A-%20Nama%20Platform:%20%0A-%20Contoh%20Link%20Konten:%20%0A-%20Catatan%20Tambahan:%20%0A%0ATerima%20kasih!"
          onClick={() => sounds.playClick()}
          style={{ transitionDelay: `${platformList.length * 45}ms` }}
          className={`bg-[#FFDE00] neo-border neo-shadow-sm sm:neo-shadow p-2.5 sm:p-4 flex flex-col justify-between cursor-pointer hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] -rotate-1 transition-all group ${
            isInView ? 'scroll-item-visible' : 'scroll-item-hidden'
          }`}
          title="Kirim Usulan Platform ke Email Pengembang (januarcproject@gmail.com)"
        >
          <div>
            <div className="w-7 h-7 sm:w-10 sm:h-10 bg-white neo-border-sm rounded-full flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_rgba(0,0,0,1)] mb-1 sm:mb-2 group-hover:scale-110 transition-transform">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-black fill-black" />
            </div>
            <h3 className="font-['Space_Grotesk'] text-xs sm:text-base md:text-lg font-black text-black mb-0.5 sm:mb-1">
              Request Lain?
            </h3>
            <p className="text-[10px] sm:text-xs font-bold text-gray-900 leading-tight sm:leading-relaxed line-clamp-2">
              Mau kami tambahkan platform lain? Kirim usulanmu!
            </p>
          </div>

          <div className="pt-1.5 sm:pt-2 border-t sm:border-t-2 border-black/15 flex items-center justify-between font-['Space_Grotesk'] text-[10px] sm:text-[11px] font-black uppercase text-black">
            <span>Kirim Usulan</span>
            <div className="w-4.5 h-4.5 sm:w-5 sm:h-5 bg-white neo-border-sm rounded flex items-center justify-center group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
              <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-black" />
            </div>
          </div>
        </a>
      </div>

    </section>
  );
}
