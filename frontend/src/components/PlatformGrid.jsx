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
      className="sticky top-[78px] z-20 w-full min-h-[calc(100vh-78px)] bg-[#f3f3f3] border-t-[5px] border-black stack-shadow flex flex-col justify-center items-center py-6 md:py-10 px-4 md:px-8 relative"
    >
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-50 pointer-events-none z-0" />
      
      {/* Section Title */}
      <div className={`text-center mb-6 md:mb-8 relative z-10 max-w-4xl w-full ${isInView ? 'scroll-title-visible' : 'scroll-title-hidden'}`}>
        <div className="absolute top-1/2 left-0 right-0 h-[4px] bg-black -z-0 hidden md:block" />
        <h2 className="relative z-10 inline-block bg-white px-5 md:px-7 py-2 md:py-2.5 neo-border-thick neo-shadow font-['Space_Grotesk'] text-2xl md:text-3xl font-black uppercase rotate-[-0.5deg]">
          <span className="text-black">PLATFORM YANG </span>
          <span className="bg-[#FFDE00] px-2 neo-border-sm mx-1 inline-block rotate-1">
            BISA DISIKAT!
          </span>
        </h2>
        <p className="mt-2 font-bold text-gray-700 max-w-xl mx-auto text-xs md:text-sm">
          Klik salah satu platform di bawah untuk langsung mencoba link demo secara instan:
        </p>
      </div>

      {/* Grid of Platform Cards (Responsive 1-col on mobile, 2 on tablet, 4 on desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-6xl w-full relative z-10">
        {platformList.map((p, idx) => {
          const Icon = p.icon;
          return (
            <div
              key={p.id}
              onClick={() => handleCardClick(p)}
              style={{ 
                backgroundColor: p.bgCard,
                transitionDelay: `${idx * 60}ms`
              }}
              className={`neo-border neo-shadow p-4 sm:p-5 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:rotate-1 relative group ${
                isInView ? 'scroll-item-visible' : 'scroll-item-hidden'
              }`}
            >
              {/* Corner Badge */}
              <div 
                className="absolute -top-3 -right-2 px-2.5 py-0.5 font-['Space_Grotesk'] font-black text-[11px] neo-border-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rotate-3 group-hover:rotate-0 transition-transform"
                style={{ backgroundColor: p.badgeBg, color: p.badgeBg === '#FF5C5C' ? '#ffffff' : '#000000' }}
              >
                {p.badge}
              </div>

              <div>
                {/* Platform Icon & Name */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 bg-white neo-border-sm rounded-full flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] group-hover:rotate-12 transition-transform duration-300 shrink-0">
                    <Icon className="w-5.5 h-5.5 sm:w-6 sm:h-6" style={{ color: p.color === '#000000' ? '#1b1b1b' : p.color }} />
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="font-['Space_Grotesk'] text-lg sm:text-xl font-black text-black leading-tight truncate">
                      {p.name}
                    </h3>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-600">
                      Multi-Format
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm font-bold text-gray-800 mb-3 leading-relaxed">
                  {p.desc}
                </p>

                {/* Supported tags */}
                <div className="flex flex-wrap gap-1.5 mb-3.5">
                  {p.supported.slice(0, 3).map((item, i) => (
                    <span 
                      key={i} 
                      className="bg-white/90 neo-border-sm text-[11px] font-['Space_Grotesk'] font-bold px-2 py-0.5"
                    >
                      ✓ {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Action */}
              <div className="pt-2.5 border-t-2 border-black/15 flex items-center justify-between font-['Space_Grotesk'] text-xs font-black uppercase text-black">
                <span>Coba Sikat</span>
                <div className="w-6 h-6 bg-[#FFDE00] neo-border-sm rounded flex items-center justify-center group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>

            </div>
          );
        })}

        {/* Bonus Card: Request Platform -> Direct Personal Email */}
        <a 
          href="mailto:januarcproject@gmail.com?subject=Request%20Platform%20Baru%20-%20SikatVideo&body=Halo%20Januarc%20Project,%0A%0ASaya%20ingin%20mengusulkan%20penambahan%20platform%20baru%20di%20SikatVideo:%0A-%20Nama%20Platform:%20%0A-%20Contoh%20Link%20Konten:%20%0A-%20Catatan%20Tambahan:%20%0A%0ATerima%20kasih!"
          onClick={() => sounds.playClick()}
          style={{ transitionDelay: `${platformList.length * 60}ms` }}
          className={`bg-[#FFDE00] neo-border neo-shadow p-4 sm:p-5 flex flex-col justify-between cursor-pointer hover:-translate-y-1.5 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] -rotate-1 transition-all group ${
            isInView ? 'scroll-item-visible' : 'scroll-item-hidden'
          }`}
          title="Kirim Usulan Platform ke Email Pengembang (januarcproject@gmail.com)"
        >
          <div>
            <div className="w-11 h-11 sm:w-12 sm:h-12 bg-white neo-border-sm rounded-full flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] mb-3 group-hover:scale-110 transition-transform">
              <Sparkles className="w-5.5 h-5.5 text-black fill-black" />
            </div>
            <h3 className="font-['Space_Grotesk'] text-lg sm:text-xl font-black text-black mb-1">
              Request Platform?
            </h3>
            <p className="text-xs sm:text-sm font-bold text-gray-900 leading-relaxed mb-3">
              Mau kami tambahkan platform lain seperti CapCut atau Bstation? Kirim masukan kamu!
            </p>
          </div>

          <div className="pt-2.5 border-t-2 border-black/15 flex items-center justify-between font-['Space_Grotesk'] text-xs font-black uppercase text-black">
            <span>Kirim Email Usulan</span>
            <div className="w-6 h-6 bg-white neo-border-sm rounded flex items-center justify-center group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
              <Mail className="w-4 h-4 text-black" />
            </div>
          </div>
        </a>
      </div>

    </section>
  );
}
