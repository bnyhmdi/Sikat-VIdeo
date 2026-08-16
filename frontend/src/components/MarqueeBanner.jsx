import React from 'react';
import { Sparkles, Flame, ShieldCheck, Zap, Download } from 'lucide-react';

const ITEMS = [
  { icon: Flame, text: "1.420.890+ VIDEO DISIKAT HARI INI", color: "text-[#FF5C5C]" },
  { icon: Zap, text: "100% GRATIS TANPA WATERMARK", color: "text-[#FFDE00]" },
  { icon: ShieldCheck, text: "TIKTOK • INSTAGRAM • YOUTUBE • FACEBOOK • PINTEREST • X", color: "text-[#00D1FF]" },
  { icon: Sparkles, text: "KECEPATAN GILA", color: "text-[#00E599]" },
  { icon: Download, text: "SUPPORT MP4 1080P & MP3 HQ 320KBPS", color: "text-white" }
];

export default function MarqueeBanner() {
  return (
    <div 
      className="w-full bg-black text-white border-y-[4px] border-black overflow-hidden py-3 select-none relative z-30 shadow-[0_4px_0_0_rgba(0,0,0,1)] reveal-marquee"
    >
      <div className="animate-marquee-smooth whitespace-nowrap font-['Space_Grotesk'] text-sm md:text-base font-extrabold uppercase tracking-wider">
        {/* Track 1 */}
        <div className="flex items-center shrink-0">
          {ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={`t1-${idx}`} className="flex items-center gap-2.5 mx-6">
                <Icon className={`w-4 h-4 ${item.color} fill-current flex-shrink-0`} />
                <span className="tracking-wide">{item.text}</span>
                <span className="text-[#FFDE00] ml-3 font-black text-lg">•</span>
              </div>
            );
          })}
        </div>

        {/* Track 2 (Exact clone for seamless infinite looping from right to left) */}
        <div className="flex items-center shrink-0">
          {ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={`t2-${idx}`} className="flex items-center gap-2.5 mx-6">
                <Icon className={`w-4 h-4 ${item.color} fill-current flex-shrink-0`} />
                <span className="tracking-wide">{item.text}</span>
                <span className="text-[#FFDE00] ml-3 font-black text-lg">•</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
