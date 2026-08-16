import React, { useEffect, useState } from 'react';
import { Zap, ShieldCheck } from 'lucide-react';

const FETCH_STAGES = [
  { text: "🛰️ Mengendus link dan menghubungi server...", progress: 35 },
  { text: "✂️ Mengekstrak video tanpa watermark...", progress: 68 },
  { text: "⚡ Menyiapkan daftar format Full HD...", progress: 92 }
];

export default function DownloadProgress() {
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStageIdx((prev) => (prev + 1) % FETCH_STAGES.length);
    }, 600);

    return () => clearInterval(interval);
  }, []);

  const currentStage = FETCH_STAGES[stageIdx];

  return (
    <div className="w-full max-w-2xl mx-auto my-8 px-4 animate-fade-in-up">
      <div className="bg-white neo-border-thick neo-shadow-lg p-6 md:p-8 relative rotate-[-0.5deg] overflow-hidden">
        
        {/* Top Badges */}
        <div className="flex justify-between items-center mb-4">
          <div className="bg-[#FFDE00] px-3 py-1 neo-border-sm font-['Space_Grotesk'] text-xs font-black uppercase flex items-center gap-1 -rotate-1">
            <Zap className="w-3.5 h-3.5 fill-black" />
            <span>MENGAMBIL DATA ASLI</span>
          </div>

          <div className="font-['Space_Grotesk'] text-sm font-black bg-black text-[#FFDE00] px-3 py-1 neo-border-sm">
            PROSES CEPAT ⚡
          </div>
        </div>

        {/* Dynamic Status Text */}
        <h3 className="font-['Space_Grotesk'] text-lg md:text-xl font-black text-black mb-4 flex items-center gap-2">
          <span className="inline-block animate-spin text-xl">⏳</span>
          <span>{currentStage.text}</span>
        </h3>

        {/* Striped Neo-Brutalist Progress Bar */}
        <div className="w-full h-8 md:h-10 bg-gray-100 neo-border p-1 relative overflow-hidden">
          <div
            className="h-full bg-[#00D1FF] bg-striped-animated transition-all duration-500 ease-out flex items-center justify-end pr-2 font-['Space_Grotesk'] text-xs font-black"
            style={{ width: `${currentStage.progress}%` }}
          >
            <span className="text-black font-black">MEMPROSES</span>
          </div>
        </div>

        {/* Bottom Status */}
        <div className="mt-4 flex items-center justify-between text-xs font-bold text-gray-600">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-[#00E599]" />
            100% Bebas Watermark &amp; Resolusi Asli
          </span>
          <span className="font-mono"></span>
        </div>

      </div>
    </div>
  );
}
