import React, { useState, useEffect, useRef } from 'react';
import { Download, Link2, Clipboard, Check, X, Sparkles, AlertCircle, ArrowRight, Music, Camera, Play, ThumbsUp, Pin, Zap, Flame, Rocket } from 'lucide-react';
import { detectPlatform, PLATFORMS } from '../utils/platforms';
import { sounds } from '../utils/audio';

export default function HeroSection({
  url,
  setUrl,
  onSikat,
  isLoading,
  detectedPlatform,
  setDetectedPlatform,
  revealStage = 6
}) {
  const [isPasting, setIsPasting] = useState(false);
  const [isKeystrokeActive, setIsKeystrokeActive] = useState(false);
  const [particles, setParticles] = useState([]);
  const [inputError, setInputError] = useState(false);
  const [justPastedToast, setJustPastedToast] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const platform = detectPlatform(url);
    setDetectedPlatform(platform);
  }, [url, setDetectedPlatform]);

  // Particle spawn on EVERY single keystroke or character change!
  const triggerKeystrokeParticle = (charCount = 0) => {
    sounds.playPop(420 + ((charCount * 37) % 350));
    
    setIsKeystrokeActive(true);
    setTimeout(() => setIsKeystrokeActive(false), 120);

    const emojis = ['⚡', '✨', '🔥', '⭐', '💥', '🚀', '💫', '🎉'];
    const chosenEmoji = emojis[Math.floor(Math.random() * emojis.length)];

    const approxLeft = Math.min(80, Math.max(12, 10 + (charCount * 2.5) % 65));

    const newParticle = {
      id: Date.now() + Math.random(),
      emoji: chosenEmoji,
      tx: `${(Math.random() - 0.5) * 80}px`,
      ty: `${-25 - Math.random() * 55}px`,
      tr: `${(Math.random() - 0.5) * 45}deg`,
      left: `${approxLeft}%`
    };

    setParticles((prev) => [...prev.slice(-15), newParticle]);

    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== newParticle.id));
    }, 700);
  };

  const triggerPasteAnimation = (sourcePlatform = null) => {
    setIsPasting(true);
    setJustPastedToast(true);
    sounds.playPop(520);
    setTimeout(() => sounds.playPop(880), 80);

    const emojis = ['⚡', '✨', '🔥', '🚀', '🎉', '💥', '✨'];
    const newParticles = Array.from({ length: 10 }).map((_, i) => ({
      id: Date.now() + i + Math.random(),
      emoji: emojis[i % emojis.length],
      tx: `${(Math.random() - 0.5) * 180}px`,
      ty: `${-35 - Math.random() * 80}px`,
      tr: `${(Math.random() - 0.5) * 60}deg`,
      left: `${25 + Math.random() * 50}%`
    }));

    setParticles((prev) => [...prev.slice(-15), ...newParticles]);

    setTimeout(() => {
      setIsPasting(false);
    }, 600);

    setTimeout(() => {
      setJustPastedToast(false);
    }, 1800);
  };

  const handleInputChange = (e) => {
    const newVal = e.target.value;
    setUrl(newVal);
    
    if (newVal.length > 0) {
      triggerKeystrokeParticle(newVal.length);
    }
  };

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          setUrl(text.trim());
          const p = detectPlatform(text.trim());
          setDetectedPlatform(p);
          triggerPasteAnimation(p);
        } else {
          sounds.playError();
        }
      } else {
        alert("Gunakan Ctrl+V untuk menempel tautan.");
      }
    } catch (err) {
      console.warn("Clipboard access denied or unavailable", err);
      sounds.playError();
    }
  };

  const handleClear = () => {
    sounds.playPop(300);
    setUrl('');
    setDetectedPlatform(null);
    if (inputRef.current) inputRef.current.focus();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!url || !url.trim()) {
      sounds.playError();
      setInputError(true);
      setTimeout(() => setInputError(false), 800);
      return;
    }
    sounds.playBoing();
    onSikat(url);
  };

  const handleSampleClick = (sampleUrl, platformKey) => {
    setUrl(sampleUrl);
    setDetectedPlatform(PLATFORMS[platformKey]);
    triggerPasteAnimation(PLATFORMS[platformKey]);
    setTimeout(() => {
      onSikat(sampleUrl, PLATFORMS[platformKey]);
    }, 300);
  };

  return (
    <section id="hero-section" className="sticky top-[78px] z-10 w-full min-h-[calc(100vh-78px)] flex flex-col items-center justify-center text-center px-4 md:px-8 py-12 md:py-20 relative bg-[#f9f9f9] border-b-[5px] border-black overflow-hidden">
      
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-60 pointer-events-none z-0" />
      
      {/* Crowded Floating Abstract Objects - Appear on Stage >= 6 */}
      {revealStage >= 6 && (
        <>
          <div className="absolute top-20 left-10 w-20 h-20 bg-[#00d9ff] rounded-full neo-border neo-shadow -rotate-6 z-0 hidden md:flex items-center justify-center animate-float1 pop-entrance-spring">
            <span className="font-['Space_Grotesk'] font-black text-xs text-black">⚡ 100%</span>
          </div>
          
          <div className="absolute top-40 right-20 w-24 h-24 bg-[#ff4d4d] neo-border neo-shadow rotate-12 z-0 hidden md:flex flex-col items-center justify-center animate-float2 pop-entrance-spring">
            <span className="font-['Space_Grotesk'] font-black text-xs text-white text-center leading-none">NO<br/>WM</span>
          </div>
          
          <div 
            className="absolute top-72 left-[12%] w-0 h-0 border-l-[35px] border-l-transparent border-b-[60px] border-b-[#ffde00] border-r-[35px] border-r-transparent filter drop-shadow-[6px_6px_0px_rgba(0,0,0,1)] -rotate-12 z-0 hidden md:block animate-float3 pop-entrance-spring" 
          />
          
          <div 
            className="absolute top-60 right-[14%] w-16 h-16 bg-[#ffde00] neo-border neo-shadow rotate-45 z-0 hidden md:flex items-center justify-center animate-float1 pop-entrance-spring" 
            style={{ animationDelay: '1s' }}
          >
            <Sparkles className="w-6 h-6 text-black" />
          </div>
          
          <div 
            className="absolute bottom-20 left-[6%] w-14 h-14 bg-[#00d9ff] neo-border neo-shadow rotate-12 z-0 hidden md:flex items-center justify-center animate-float2 pop-entrance-spring" 
            style={{ animationDelay: '0.5s' }}
          >
            <span className="font-['Space_Grotesk'] font-black text-xs text-black">HD 4K</span>
          </div>
          
          <div 
            className="absolute top-10 right-[35%] w-9 h-9 bg-[#ff4d4d] rounded-full neo-border neo-shadow z-0 hidden md:block animate-float3 pop-entrance-spring" 
            style={{ animationDelay: '2s' }} 
          />

          <div 
            className="absolute bottom-32 right-[25%] w-10 h-10 bg-white neo-border neo-shadow rotate-12 z-0 hidden lg:flex items-center justify-center animate-float1 pop-entrance-spring"
            style={{ animationDelay: '1.5s' }}
          >
            <span className="text-xs font-black">🔥</span>
          </div>
        </>
      )}

      {/* Main Center Content Container */}
      <div className="relative z-10 flex flex-col items-center max-w-4xl w-full">
        
        {/* Stage 3: Top Floating Badge & Title */}
        {revealStage >= 3 && (
          <>
            {/* Top Floating Badge */}
            <div className="relative inline-block mb-4 md:mb-6 pop-entrance-spring">
              <div className="absolute -top-3.5 -right-5 bg-[#FFDE00] text-black px-2.5 py-1 font-['Space_Grotesk'] text-xs font-black uppercase neo-border neo-shadow-sm rotate-12 z-20 animate-bounce">
                KILAT!
              </div>
              <div className="bg-[#FF5C5C] text-white px-5 md:px-7 py-1.5 md:py-2 font-['Space_Grotesk'] font-black uppercase neo-border -rotate-2 neo-shadow text-base md:text-xl neo-btn cursor-default">
                ✨ 100% Gratis &amp; Tanpa Batas Harian
              </div>
            </div>

            {/* Main Brutalist Title */}
            <div className="relative mb-6 pop-entrance-spring">
              <h1 className="font-['Space_Grotesk'] text-4xl sm:text-6xl md:text-7xl font-black uppercase leading-[1.08] tracking-tight bg-white px-6 py-4 md:py-5 neo-border neo-shadow-lg inline-block rotate-[-0.5deg]">
                SIKAT VIDEO <br className="hidden sm:inline" />
                <span className="text-black bg-[#00D1FF] px-3 neo-border-sm mx-1 inline-block -rotate-1">
                  DARI MANA AJA!
                </span>
              </h1>
            </div>

            {/* Subtitle description */}
            <p className="font-['Plus_Jakarta_Sans'] text-base md:text-xl font-bold max-w-2xl mb-8 bg-white/95 px-5 py-3 neo-border neo-shadow-sm text-neutral-800 leading-relaxed pop-entrance-spring">
              Download video dari platform favoritmu cuma sekali klik! TikTok, IG, FB, Pinterest, YouTube, Twitter/X — semua bisa disikat tanpa sisa.
            </p>
          </>
        )}

        {/* Stage 4: Big URL Input Box Form */}
        {revealStage >= 4 && (
          <div className="w-full max-w-3xl relative group/card pop-entrance-spring">
            
            {/* Animated Particles when typing EVERY single character or pasting */}
            {particles.map((p) => (
              <div
                key={p.id}
                className="particle-bubble text-2xl z-30 select-none"
                style={{
                  left: p.left,
                  top: '-15px',
                  '--tx': p.tx,
                  '--ty': p.ty,
                  '--tr': p.tr,
                }}
              >
                {p.emoji}
              </div>
            ))}

            {/* Active Platform Badge Indicator with Slam-In Animation */}
            {detectedPlatform && (
              <div className="absolute -top-5 left-6 z-20 flex items-center gap-2 bg-[#FFDE00] text-black font-['Space_Grotesk'] font-black text-xs md:text-sm px-3.5 py-1.5 neo-border neo-shadow-sm animate-badge-slam select-none">
                <Sparkles className="w-4 h-4 text-black animate-spin" />
                <span>LINK {detectedPlatform.name.toUpperCase()} TERDETEKSI!</span>
                <span 
                  className="px-1.5 py-0.5 rounded text-[10px] font-black uppercase neo-border-sm text-white shadow-[1px_1px_0px_0px_rgba(0,0,0,1)]"
                  style={{ backgroundColor: detectedPlatform.color === '#000000' ? '#1b1b1b' : detectedPlatform.color }}
                >
                  {detectedPlatform.badge}
                </span>
              </div>
            )}

            {/* Just Pasted Mini Toast Badge */}
            {justPastedToast && (
              <div className="absolute -top-12 right-8 z-30 bg-[#00E599] text-black px-3 py-1 font-['Space_Grotesk'] text-xs font-black uppercase neo-border neo-shadow-sm rotate-6 animate-bounce">
                📋 BERHASIL DITEMPEL!
              </div>
            )}

            <form 
              onSubmit={handleSubmit}
              className={`flex flex-col sm:flex-row gap-3 md:gap-4 p-4 md:p-6 bg-[#00D1FF] neo-border-thick neo-shadow-lg rotate-[-0.5deg] transition-all duration-300 group-hover/card:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] group-hover/card:-translate-y-1 ${
                isPasting ? 'animate-paste-pop ring-4 ring-[#FFDE00]' : ''
              } ${inputError ? 'animate-wiggle border-red-600' : ''}`}
            >
              {/* Input Field Area */}
              <div className={`relative flex-grow flex items-center group/input transition-transform ${isKeystrokeActive ? 'animate-keystroke' : ''}`}>
                <input
                  ref={inputRef}
                  type="text"
                  value={url}
                  onChange={handleInputChange}
                  onPaste={() => {
                    setTimeout(() => triggerPasteAnimation(), 50);
                  }}
                  placeholder="Ketik atau tempel link video di sini..."
                  disabled={isLoading}
                  className={`w-full h-14 md:h-18 pl-4 md:pl-6 pr-28 md:pr-32 font-['Plus_Jakarta_Sans'] text-base md:text-xl font-bold neo-border bg-white placeholder:text-gray-400 hover:bg-[#FFFDEB] focus:outline-none focus:bg-[#FFFBEB] focus:ring-4 focus:ring-black/10 neo-shadow-sm transition-all duration-150 text-black ${
                    isPasting ? 'bg-[#FFFDEB] shadow-[0_0_0_4px_#FFDE00]' : ''
                  } ${inputError ? 'bg-[#FFE5E5] border-red-600' : ''}`}
                />

                {/* Paste or Clear Utility Button inside input with tactile hover animations */}
                <div className="absolute right-3 flex items-center gap-1.5">
                  {url ? (
                    <button
                      type="button"
                      onClick={handleClear}
                      title="Hapus Link"
                      className="w-8 h-8 md:w-9 md:h-9 bg-gray-100 hover:bg-[#FF5C5C] hover:text-white hover:scale-110 hover:rotate-12 neo-border-sm rounded flex items-center justify-center transition-all duration-150 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:scale-95"
                    >
                      <X className="w-4 h-4 stroke-[3]" />
                    </button>
                  ) : (
                    <div className="relative group/tempel">
                      <div className="absolute -top-9 left-1/2 -translate-x-1/2 opacity-0 group-hover/tempel:opacity-100 group-hover/tempel:-translate-y-1 transition-all duration-150 pointer-events-none bg-black text-[#FFDE00] font-['Space_Grotesk'] text-[11px] font-black px-2 py-0.5 rounded whitespace-nowrap shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                        📋 Paste Link
                      </div>

                      <button
                        type="button"
                        onClick={handlePaste}
                        onMouseEnter={() => sounds.playPop(480)}
                        title="Tempel dari Clipboard"
                        className={`px-3.5 py-1.5 bg-[#FFDE00] hover:bg-[#FFE600] text-black font-['Space_Grotesk'] text-xs md:text-sm font-black neo-border-sm flex items-center gap-1.5 cursor-pointer shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all duration-150 hover:scale-110 hover:-rotate-3 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:scale-95 active:translate-x-0.5 active:translate-y-0.5 ${
                          isPasting ? 'bg-[#00E599] scale-110' : ''
                        }`}
                      >
                        {isPasting ? (
                          <>
                            <Check className="w-4 h-4 stroke-[3] text-black animate-bounce" />
                            <span>TEMPEL!</span>
                          </>
                        ) : (
                          <>
                            <Clipboard className="w-4 h-4 stroke-[2.5] group-hover/tempel:rotate-12 group-hover/tempel:scale-110 transition-transform duration-200" />
                            <span>TEMPEL</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Sikat / Submit Button with tactile hover thump */}
              <button
                type="submit"
                disabled={isLoading}
                className={`h-14 md:h-18 px-6 md:px-8 bg-[#FFDE00] hover:bg-[#FFE600] neo-border neo-shadow font-['Space_Grotesk'] text-lg md:text-2xl font-black uppercase neo-btn whitespace-nowrap flex items-center justify-center gap-2 transition-all cursor-pointer group/sikat ${
                  isLoading 
                    ? 'opacity-80 cursor-wait' 
                    : url ? 'animate-thump bg-[#ffe24a] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:scale-105' : 'hover:scale-102'
                }`}
              >
                {isLoading ? (
                  <>
                    <span className="inline-block animate-spin">⚡</span>
                    <span>MENYIKAT...</span>
                  </>
                ) : (
                  <>
                    <span>SIKAT!</span>
                    <Download className="w-6 h-6 stroke-[3] group-hover/sikat:translate-y-0.5 transition-transform duration-150" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Stage 5: Quick Sample Link Pills for 1-Click Instant Testing */}
        {revealStage >= 5 && (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 max-w-3xl z-10 pop-entrance-spring">
              <span className="text-xs md:text-sm font-['Space_Grotesk'] font-black uppercase text-black bg-white px-2.5 py-1 neo-border-sm rotate-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                ⚡ Coba Contoh:
              </span>

              <button
                onClick={() => handleSampleClick(PLATFORMS.tiktok.sampleUrl, 'tiktok')}
                className="bg-white hover:bg-[#FFDE00] px-3 py-1 font-['Space_Grotesk'] text-xs font-bold neo-border-sm neo-shadow-xs flex items-center gap-1.5 transition-all neo-btn"
              >
                <Music className="w-3.5 h-3.5 text-black" />
                <span>TikTok (No WM)</span>
              </button>

              <button
                onClick={() => handleSampleClick(PLATFORMS.instagram.sampleUrl, 'instagram')}
                className="bg-white hover:bg-[#FFE5E5] px-3 py-1 font-['Space_Grotesk'] text-xs font-bold neo-border-sm neo-shadow-xs flex items-center gap-1.5 transition-all neo-btn"
              >
                <Camera className="w-3.5 h-3.5 text-[#E1306C]" />
                <span>Instagram Reels</span>
              </button>

              <button
                onClick={() => handleSampleClick(PLATFORMS.youtube.sampleUrl, 'youtube')}
                className="bg-white hover:bg-[#FFF0E5] px-3 py-1 font-['Space_Grotesk'] text-xs font-bold neo-border-sm neo-shadow-xs flex items-center gap-1.5 transition-all neo-btn"
              >
                <Play className="w-3.5 h-3.5 text-red-600 fill-red-600" />
                <span>YouTube Shorts</span>
              </button>

              <button
                onClick={() => handleSampleClick(PLATFORMS.facebook.sampleUrl, 'facebook')}
                className="bg-white hover:bg-[#E5F0FF] px-3 py-1 font-['Space_Grotesk'] text-xs font-bold neo-border-sm neo-shadow-xs flex items-center gap-1.5 transition-all neo-btn"
              >
                <ThumbsUp className="w-3.5 h-3.5 text-blue-600 fill-blue-600" />
                <span>Facebook Reel</span>
              </button>

              <button
                onClick={() => handleSampleClick(PLATFORMS.pinterest.sampleUrl, 'pinterest')}
                className="bg-white hover:bg-[#FFE5EC] px-3 py-1 font-['Space_Grotesk'] text-xs font-bold neo-border-sm neo-shadow-xs flex items-center gap-1.5 transition-all neo-btn"
              >
                <Pin className="w-3.5 h-3.5 text-red-700" />
                <span>Pinterest</span>
              </button>
            </div>

            {/* Notice Info */}
            <div className="mt-4 flex items-center gap-1.5 text-xs md:text-sm font-bold text-gray-700 pop-entrance-spring">
              <Sparkles className="w-4 h-4 text-[#FFDE00] fill-current" />
              <span>Server otomatis menghapus watermark video tanpa mengurangi kualitas resolusi.</span>
            </div>
          </>
        )}

      </div>
    </section>
  );
}
