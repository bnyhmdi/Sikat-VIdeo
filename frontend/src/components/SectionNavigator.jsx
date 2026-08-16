import React, { useState, useEffect } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { sounds } from '../utils/audio';

const SECTIONS = [
  { id: 'hero-section', label: '01 SIKAT', color: '#FFDE00' },
  { id: 'platforms-section', label: '02 PLATFORM', color: '#00D1FF' },
  { id: 'steps-section', label: '03 CARA PAKAI', color: '#C4A8FF' },
  { id: 'features-section', label: '04 FITUR', color: '#00E599' },
  { id: 'faq-section', label: '05 FAQ', color: '#FFDE00' },
  { id: 'about-section', label: '06 TENTANG', color: '#00D1FF' },
  { id: 'footer-section', label: '07 BAWAH', color: '#FF5C5C' }
];

export default function SectionNavigator() {
  const [activeId, setActiveId] = useState('hero-section');

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      
      let cumulative = 0;
      let matchedId = SECTIONS[0].id;
      
      for (let i = 0; i < SECTIONS.length; i++) {
        const el = document.getElementById(SECTIONS[i].id);
        const h = el ? el.offsetHeight : (window.innerHeight - 78);
        
        if (scrollY >= cumulative - 80) {
          matchedId = SECTIONS[i].id;
        }
        cumulative += h;
      }
      
      setActiveId(matchedId);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    sounds.playClick();
    
    if (id === 'hero-section') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveId('hero-section');
      return;
    }

    if (id === 'footer-section') {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
      setActiveId('footer-section');
      return;
    }

    let targetScrollY = 0;
    for (let i = 0; i < SECTIONS.length; i++) {
      if (SECTIONS[i].id === id) {
        break;
      }
      const el = document.getElementById(SECTIONS[i].id);
      const h = el ? el.offsetHeight : (window.innerHeight - 78);
      targetScrollY += h;
    }

    window.scrollTo({
      top: targetScrollY,
      behavior: 'smooth'
    });
    setActiveId(id);
  };

  return (
    <nav 
      aria-label="Section Navigator" 
      className="fixed right-3 md:right-5 top-1/2 -translate-y-1/2 z-[9999] flex flex-col items-center gap-1.5 p-1.5 md:p-2 bg-white/95 backdrop-blur-sm neo-border-sm neo-shadow select-none"
    >
      {/* Quick Scroll To Top Button */}
      <button
        type="button"
        onClick={() => scrollToSection('hero-section')}
        className="w-7 h-7 bg-[#FFDE00] hover:bg-[#FFE600] text-black neo-border-sm flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
        title="Gulir Cepat ke Paling Atas ↑"
      >
        <ArrowUp className="w-4 h-4 stroke-[3]" />
      </button>

      <div className="w-full h-[2px] bg-black/20 my-0.5" />

      {/* Section Dots List */}
      {SECTIONS.slice(0, 6).map((sec) => {
        const isActive = activeId === sec.id;
        return (
          <div key={sec.id} className="relative group flex items-center justify-end">
            {/* Tooltip Label Badge on Hover / Active */}
            <div
              className={`absolute right-9 px-2.5 py-1 font-['Space_Grotesk'] text-xs font-black uppercase neo-border-sm whitespace-nowrap pointer-events-none transition-all duration-150 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
                isActive
                  ? 'opacity-100 translate-x-0 bg-[#FFDE00] text-black scale-105'
                  : 'opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 bg-black text-[#FFDE00]'
              }`}
            >
              {sec.label}
            </div>

            {/* Clickable Dot Indicator */}
            <button
              type="button"
              onClick={() => scrollToSection(sec.id)}
              className={`neo-border-sm transition-all duration-200 cursor-pointer flex items-center justify-center ${
                isActive
                  ? 'w-7 h-5 bg-[#FFDE00] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] scale-110'
                  : 'w-4.5 h-4.5 bg-gray-100 hover:bg-[#FFFDEB] shadow-[1px_1px_0px_0px_rgba(0,0,0,1)] hover:scale-115'
              }`}
              style={{
                backgroundColor: isActive ? sec.color : undefined
              }}
              title={sec.label}
            >
              {isActive && (
                <div className="w-1.5 h-1.5 bg-black rounded-full animate-pulse" />
              )}
            </button>
          </div>
        );
      })}

      <div className="w-full h-[2px] bg-black/20 my-0.5" />

      {/* Quick Scroll To Bottom Button */}
      <button
        type="button"
        onClick={() => scrollToSection('footer-section')}
        className="w-7 h-7 bg-[#00D1FF] hover:bg-[#33DCFF] text-black neo-border-sm flex items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95 shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
        title="Gulir Cepat ke Paling Bawah ↓"
      >
        <ArrowDown className="w-4 h-4 stroke-[3]" />
      </button>
    </nav>
  );
}
