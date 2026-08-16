import React, { useState, useEffect } from 'react';
import { Sparkles, Zap, ArrowRight, Video, Flame } from 'lucide-react';
import { sounds } from '../utils/audio';

export default function IntroLoader({ onFinish }) {
  const [step, setStep] = useState(1); // 1: question, 2: punchline, 3: pure fade out, 4: done
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Step 1: Question pops
    sounds.playPop(480);

    // Progress bar animation
    const progressTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressTimer);
          return 100;
        }
        return prev + 5;
      });
    }, 40);

    // Step 2: Punchline slams in at 1100ms
    const step2Timer = setTimeout(() => {
      setStep(2);
      sounds.playPop(880);
      setTimeout(() => sounds.playSuccess(), 120);
    }, 1100);

    // Step 3: Start pure gentle fade out at 2300ms
    const step3Timer = setTimeout(() => {
      setStep(3);
    }, 2300);

    // Step 4: Finished after smooth fade (3100ms)
    const step4Timer = setTimeout(() => {
      setStep(4);
      onFinish();
    }, 3100);

    return () => {
      clearInterval(progressTimer);
      clearTimeout(step2Timer);
      clearTimeout(step3Timer);
      clearTimeout(step4Timer);
    };
  }, [onFinish]);

  const handleSkip = () => {
    sounds.playClick();
    setStep(3);
    setTimeout(() => {
      setStep(4);
      onFinish();
    }, 250);
  };

  if (step === 4) return null;

  return (
    <div
      className={`fixed inset-0 z-[99999] bg-[#f9f9f9] text-[#1b1b1b] flex flex-col items-center justify-center p-4 select-none overflow-hidden ${
        step === 3 ? 'animate-pure-fade-out' : ''
      }`}
    >
      {/* Background Grid Pattern & Shapes */}
      <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none" />

      {/* Floating Animated Geometric Stickers */}
      <div className="absolute top-10 left-8 md:left-20 w-16 h-16 bg-[#00D1FF] rounded-full neo-border neo-shadow -rotate-12 animate-float1 flex items-center justify-center">
        <Video className="w-7 h-7 text-black" />
      </div>

      <div className="absolute bottom-12 left-10 md:left-24 w-14 h-14 bg-[#FF5C5C] neo-border neo-shadow rotate-12 animate-float2 flex items-center justify-center">
        <Flame className="w-6 h-6 text-white" />
      </div>

      <div className="absolute top-14 right-8 md:right-24 w-16 h-16 bg-[#FFDE00] neo-border neo-shadow rotate-45 animate-float3 flex items-center justify-center">
        <Sparkles className="w-7 h-7 text-black" />
      </div>

      <div className="absolute bottom-14 right-10 md:right-28 w-14 h-14 bg-[#00E599] rounded-full neo-border neo-shadow -rotate-6 animate-float1 flex items-center justify-center">
        <Zap className="w-6 h-6 text-black" />
      </div>

      {/* Skip Button */}
      <button
        onClick={handleSkip}
        className="absolute top-6 right-6 z-20 bg-white hover:bg-[#FFDE00] text-black px-4 py-2 font-['Space_Grotesk'] text-xs md:text-sm font-black uppercase neo-border neo-shadow-sm flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
      >
        <span>LEWATI</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      {/* Center Dialogue Cards Container */}
      <div className="relative z-10 max-w-2xl w-full flex flex-col items-center gap-5 text-center">
        
        {/* Step 1: Question Box */}
        {step >= 1 && (
          <div className="animate-intro-card bg-white p-6 md:p-8 neo-border-thick neo-shadow-xl rotate-[-1.5deg] max-w-xl w-full">
            <div className="inline-block bg-[#FF5C5C] text-white font-['Space_Grotesk'] text-xs md:text-sm font-black px-3 py-1 neo-border-sm mb-3 rotate-[-1deg]">
              🤔 PERTANYAAN NETIZEN:
            </div>
            <h2 className="font-['Space_Grotesk'] text-2xl sm:text-3xl md:text-4xl font-black uppercase leading-tight text-black">
              "Bingung download video sosmed di mana?"
            </h2>
          </div>
        )}

        {/* Step 2: Solution Punchline Box */}
        {step >= 2 && (
          <div className="animate-intro-punchline bg-[#FFDE00] p-6 md:p-8 neo-border-thick neo-shadow-xl rotate-[1.5deg] max-w-xl w-full -mt-2">
            <div className="inline-block bg-black text-[#FFDE00] font-['Space_Grotesk'] text-xs md:text-sm font-black px-3 py-1 neo-border-sm mb-3 rotate-[1deg] shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]">
              ⚡ SOLUSI KILAT:
            </div>
            <h1 className="font-['Space_Grotesk'] text-3xl sm:text-4xl md:text-5xl font-black uppercase leading-tight text-black">
              SINI KITA BANTU <br />
              <span className="bg-[#00D1FF] px-2.5 py-0.5 neo-border-sm inline-block -rotate-1 mt-1">
                SIKAT VIDEONYA!
              </span>
            </h1>
          </div>
        )}

        {/* Progress Bar & Counter */}
        <div className="w-full max-w-md mt-4">
          <div className="flex items-center justify-between text-xs font-['Space_Grotesk'] font-black uppercase mb-1.5 px-1">
            <span className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-black animate-pulse" />
              MEMPERSIAPKAN SISTEM...
            </span>
            <span>{progress}%</span>
          </div>

          <div className="w-full h-4 bg-white neo-border overflow-hidden p-0.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <div
              className="h-full bg-[#00E599] bg-striped-animated transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
