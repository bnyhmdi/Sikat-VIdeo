import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Download, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Heart, 
  MessageCircle, 
  Share2, 
  Check, 
  Copy, 
  ExternalLink, 
  Sparkles, 
  Music, 
  Film, 
  Image as ImageIcon,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  FolderArchive,
  Layers
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { startDownloadWithProgress } from '../utils/api';

export default function ResultCard({
  resultData,
  onReset,
  onAddToHistory,
  onShowToast
}) {
  const formats = Array.isArray(resultData?.formats) && resultData.formats.length > 0
    ? resultData.formats
    : [{
        id: 'default-fmt',
        formatId: 'best',
        label: resultData?.isVideo ? 'MP4 Video (HD)' : 'Foto Resolusi Penuh (HD)',
        quality: 'HD',
        size: '~10 MB',
        type: resultData?.isVideo ? 'video' : 'image',
        ext: resultData?.isVideo ? 'mp4' : 'jpg'
      }];

  const [selectedFormat, setSelectedFormat] = useState(formats[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Sync selectedFormat and reset slide index whenever resultData changes!
  React.useEffect(() => {
    if (formats.length > 0) {
      setSelectedFormat(formats[0]);
    }
    setActiveSlideIndex(0);
    setIsPlaying(false);
  }, [resultData?.id, resultData?.url]);

  const images = Array.isArray(resultData?.images) ? resultData.images : [];
  const isMultiPhoto = images.length > 1;
  const currentPreviewUrl = (isMultiPhoto && images[activeSlideIndex]) 
    ? (images[activeSlideIndex].url || images[activeSlideIndex]) 
    : (resultData?.coverUrl || '');

  // 🚀 Instant Cache: Preload all carousel images in background so slide switching is 0ms instantaneous!
  React.useEffect(() => {
    if (images.length > 0) {
      images.forEach((img) => {
        const u = typeof img === 'string' ? img : (img?.url || '');
        if (u) {
          const preImg = new Image();
          preImg.referrerPolicy = 'no-referrer';
          preImg.src = u;
        }
      });
    }
  }, [resultData?.id, images]);

  const handleFormatSelect = (fmt) => {
    sounds.playClick();
    setSelectedFormat(fmt);
  };

  const handleDownload = (customFormat = null) => {
    const formatToUse = customFormat || selectedFormat;
    sounds.playBoing();
    setIsDownloading(true);
    setDownloadProgress(5);

    // Determine the exact media URL for this format if available
    let mediaUrl = formatToUse.url || null;
    const isZip = formatToUse.formatId === 'photos-zip' || formatToUse.type === 'zip' || (formatToUse.quality && formatToUse.quality.includes('ZIP'));

    if (isZip) {
      mediaUrl = null;
    } else {
      if (!mediaUrl && formatToUse.formatId && formatToUse.formatId.startsWith('slide_')) {
        const idx = parseInt(formatToUse.formatId.replace('slide_', ''), 10) - 1;
        if (images[idx]) {
          mediaUrl = typeof images[idx] === 'string' ? images[idx] : images[idx].url;
        }
      }
      if (!mediaUrl && (formatToUse.type === 'image' || formatToUse.type === 'photo')) {
        mediaUrl = currentPreviewUrl;
      }
    }

    const imageUrls = images.map(img => typeof img === 'string' ? img : (img?.url || img)).filter(Boolean);

    // Call real backend download with SSE progress
    startDownloadWithProgress({
      url: resultData.url,
      type: isZip ? 'zip' : (formatToUse.type || 'mp4'),
      quality: formatToUse.quality || '1080p',
      formatId: formatToUse.formatId || (isZip ? 'photos-zip' : null),
      mediaUrl,
      imageUrls,
      title: resultData.title,
      author: resultData.author,
      coverUrl: resultData.coverUrl,
      onProgress: (prog) => {
        setDownloadProgress(Math.max(5, Math.min(98, Math.round(prog.percent))));
      },
      onComplete: (res) => {
        setDownloadProgress(100);
        setIsDownloading(false);
        sounds.playSuccess();

        // Trigger confetti explosion!
        try {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#FFDE00', '#00D1FF', '#FF5C5C', '#00E599', '#000000']
          });
        } catch (e) {
          console.log(e);
        }

        // Trigger single clean file download in browser
        const link = document.createElement('a');
        link.href = res.downloadUrl;
        link.setAttribute('download', res.fileName || `SikatVideo_${resultData.platform || 'Media'}_${formatToUse.quality || 'HD'}.${formatToUse.ext || 'mp4'}`);
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
          document.body.removeChild(link);
        }, 1000);

        // Add to user's LocalStorage History
        onAddToHistory({
          id: 'dl-' + Date.now(),
          title: resultData.title,
          author: resultData.author,
          platform: resultData.platform,
          platformName: resultData.platformName,
          format: formatToUse.label,
          size: formatToUse.size || (res.size ? `${(res.size / 1024 / 1024).toFixed(1)} MB` : 'Selesai'),
          coverUrl: currentPreviewUrl || resultData.coverUrl,
          downloadUrl: res.downloadUrl,
          timestamp: new Date().toISOString()
        });

        onShowToast(`Berhasil menyikat: ${formatToUse.label}!`);
      },
      onError: (err) => {
        setIsDownloading(false);
        setDownloadProgress(0);
        onShowToast(`❌ Gagal download: ${err.message || 'Coba lagi beberapa saat.'}`);
      }
    });
  };

  const handleCopyLink = () => {
    sounds.playPop();
    navigator.clipboard.writeText(selectedFormat.url || resultData.url);
    setCopiedLink(true);
    onShowToast("Link download disalin ke clipboard!");
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrevSlide = () => {
    const nextIdx = activeSlideIndex > 0 ? activeSlideIndex - 1 : images.length - 1;
    setActiveSlideIndex(nextIdx);
    const matchingFmt = resultData.formats.find(f => f.formatId === `slide_${nextIdx + 1}`);
    if (matchingFmt) setSelectedFormat(matchingFmt);
  };

  const handleNextSlide = () => {
    const nextIdx = activeSlideIndex < images.length - 1 ? activeSlideIndex + 1 : 0;
    setActiveSlideIndex(nextIdx);
    const matchingFmt = resultData.formats.find(f => f.formatId === `slide_${nextIdx + 1}`);
    if (matchingFmt) setSelectedFormat(matchingFmt);
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-12 px-4 relative z-20 animate-fade-in-up">
      
      {/* Container Card with 5px border & 10px neo shadow */}
      <div className="bg-white neo-border-thick neo-shadow-xl p-6 md:p-8 relative rotate-[-0.5deg]">
        
        {/* Floating Top Header Badges */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b-4 border-black">
          <div className="flex items-center gap-2">
            <span className="bg-[#FFDE00] text-black font-['Space_Grotesk'] text-sm md:text-base font-black px-3 py-1 neo-border-sm rotate-[-1deg]">
              ✅ BERHASIL DISIKAT!
            </span>
            <span className="bg-black text-white font-['Space_Grotesk'] text-xs md:text-sm font-bold px-2.5 py-1 rounded">
              {(resultData?.platformName || 'MEDIA').toUpperCase()}
            </span>
            {isMultiPhoto && (
              <span className="bg-[#00E599] text-black font-['Space_Grotesk'] text-xs md:text-sm font-black px-2.5 py-1 neo-border-sm flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                {images.length} FOTO SLIDE
              </span>
            )}
          </div>

          <button
            onClick={() => {
              sounds.playPop(300);
              onReset();
            }}
            className="text-xs md:text-sm font-['Space_Grotesk'] font-black uppercase text-black bg-[#f3f3f3] hover:bg-[#FFE5E5] px-3 py-1.5 neo-border-sm neo-btn flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Sikat Video Lain</span>
          </button>
        </div>

        {/* Video Preview & Details Grid */}
        <div className="grid md:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Interactive Mock Video Player / Photo Slider */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="w-full aspect-[9/14] sm:aspect-[9/12] max-h-[380px] bg-black neo-border-thick relative overflow-hidden group shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              
              {/* Media Element: Video or Image */}
              {isPlaying && resultData?.isVideo ? (
                <video
                  src={resultData?.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full relative bg-gray-900">
                  <img
                    src={currentPreviewUrl}
                    alt={resultData?.title || 'Preview'}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    loading="eager"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  {resultData?.isVideo ? (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <button
                        onClick={() => {
                          sounds.playBoing();
                          setIsPlaying(true);
                        }}
                        className="w-16 h-16 bg-[#FFDE00] rounded-full neo-border neo-shadow flex items-center justify-center neo-btn animate-thump"
                        title="Putar Video Preview"
                      >
                        <Play className="w-8 h-8 text-black fill-black ml-1" />
                      </button>
                    </div>
                  ) : (
                    <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[11px] font-['Space_Grotesk'] font-bold px-2.5 py-1 rounded flex items-center gap-1.5 backdrop-blur-sm">
                      <ImageIcon className="w-3.5 h-3.5 text-[#00E599]" />
                      <span>{isMultiPhoto ? `SLIDE ${activeSlideIndex + 1} / ${images.length}` : 'POSTINGAN FOTO HD'}</span>
                    </div>
                  )}

                  {/* Multi-Photo Slide Arrow Controls */}
                  {isMultiPhoto && (
                    <>
                      <button
                        onClick={handlePrevSlide}
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white neo-border-sm neo-shadow-sm flex items-center justify-center neo-btn hover:bg-[#FFDE00]"
                        title="Foto Sebelumnya"
                      >
                        <ChevronLeft className="w-5 h-5 text-black stroke-[3]" />
                      </button>
                      <button
                        onClick={handleNextSlide}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white neo-border-sm neo-shadow-sm flex items-center justify-center neo-btn hover:bg-[#FFDE00]"
                        title="Foto Berikutnya"
                      >
                        <ChevronRight className="w-5 h-5 text-black stroke-[3]" />
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Floating badges on media preview */}
              <div className="absolute top-2 left-2 bg-black/80 text-white text-[11px] font-['Space_Grotesk'] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                <span>{resultData?.isVideo ? `⏱️ ${resultData?.duration || '00:30'}` : (isMultiPhoto ? `📸 ${images.length} FOTO` : '📸 FOTO HD')}</span>
              </div>

              <div className={`absolute top-2 right-2 ${resultData?.isVideo ? 'bg-[#00D1FF]' : 'bg-[#A855F7] text-white'} text-black text-[11px] font-['Space_Grotesk'] font-black px-2 py-0.5 neo-border-sm rotate-2`}>
                {resultData?.isVideo ? '1080P READY' : 'ULTRA HD'}
              </div>
            </div>

            {/* Thumbnail Strip for Multi-Photo Posts */}
            {isMultiPhoto && (
              <div className="w-full mt-2 flex flex-col gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveSlideIndex(idx);
                        // Also auto-select the format for this specific slide
                        const matchingFmt = formats.find(f => f.formatId === `slide_${idx + 1}`);
                        if (matchingFmt) setSelectedFormat(matchingFmt);
                      }}
                      className={`w-12 h-12 flex-shrink-0 neo-border overflow-hidden transition-all relative ${
                        activeSlideIndex === idx ? 'border-2 border-black scale-105 neo-shadow-sm bg-[#FFDE00]' : 'opacity-60 hover:opacity-100'
                      }`}
                      title={`Lihat Slide #${idx + 1}`}
                    >
                      <img 
                        src={typeof img === 'string' ? img : (img.url || '')} 
                        alt={`Slide ${idx + 1}`} 
                        referrerPolicy="no-referrer"
                        loading="lazy" 
                        decoding="async" 
                        className="w-full h-full object-cover pointer-events-none" 
                      />
                      <span className="absolute bottom-0 right-0 bg-black/80 text-white text-[9px] font-bold px-1 pointer-events-none">
                        #{idx + 1}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Dedicated Quick Action Button for Multi-Photo Posts */}
                <div className="flex flex-col gap-1.5 w-full pt-1">
                  <button
                    onClick={() => {
                      const zipFmt = formats.find(f => f.formatId === 'photos-zip') || {
                        id: 'photo-zip-all',
                        formatId: 'photos-zip',
                        label: `Unduh Semua Foto (${images.length} Slide - ZIP)`,
                        quality: `Galeri Lengkap (${images.length} Foto)`,
                        type: 'zip',
                        ext: 'zip'
                      };
                      setSelectedFormat(zipFmt);
                      handleDownload(zipFmt);
                    }}
                    disabled={isDownloading}
                    className="w-full py-2.5 px-3 bg-[#00E599] neo-border font-['Space_Grotesk'] text-xs font-black uppercase text-black neo-btn flex items-center justify-center gap-1.5 hover:bg-[#5affc2]"
                  >
                    <FolderArchive className="w-4 h-4 stroke-[2.5]" />
                    <span>Unduh Semua ({images.length} Foto - ZIP)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Quick stats under media preview */}
            <div className="w-full mt-3 flex items-center justify-around bg-[#f3f3f3] p-2 neo-border text-xs font-['Space_Grotesk'] font-bold">
              <span className="flex items-center gap-1 text-red-600">
                <Heart className="w-3.5 h-3.5 fill-current" /> {resultData?.likes || '0'}
              </span>
              <span className="flex items-center gap-1 text-blue-600">
                <MessageCircle className="w-3.5 h-3.5" /> {resultData?.comments || '0'}
              </span>
              <span className="flex items-center gap-1 text-emerald-600">
                <Share2 className="w-3.5 h-3.5" /> {resultData?.shares || '0'}
              </span>
            </div>
          </div>

          {/* Right Column: Title, Author, Format Selector, and Download Button */}
          <div className="md:col-span-7 flex flex-col justify-between h-full">
            <div>
              {/* Author Profile */}
              <div className="flex items-center gap-3 mb-3 bg-[#FFE5E5] p-2.5 neo-border neo-shadow-sm">
                <img
                  src={resultData?.authorAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(resultData?.authorName || 'User')}&background=FFDE00&color=000000&bold=true&rounded=true`}
                  alt={resultData?.author || 'Author'}
                  className="w-11 h-11 rounded-full neo-border object-cover"
                  onError={(e) => {
                    e.target.src = `https://ui-avatars.com/api/?name=User&background=FFDE00&color=000000&bold=true&rounded=true`;
                  }}
                />
                <div className="overflow-hidden">
                  <div className="font-['Space_Grotesk'] font-black text-sm text-black truncate">
                    {resultData?.authorName || 'Creator'}
                  </div>
                  <div className="text-xs font-bold text-gray-700 truncate">
                    {resultData?.author || '@creator'}
                  </div>
                </div>
              </div>

              {/* Title / Description */}
              <h2 className="font-['Space_Grotesk'] text-lg md:text-xl font-bold text-black mb-5 line-clamp-3 leading-snug">
                "{resultData?.title || 'Media Video Sikat'}"
              </h2>

              {/* Format / Resolution Selector */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-['Space_Grotesk'] text-xs md:text-sm font-black uppercase text-black flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#FFDE00] fill-current" />
                    Pilih Format &amp; Kualitas:
                  </span>
                  <span className="text-[11px] font-bold text-gray-700 bg-white px-2 py-0.5 neo-border-sm">
                    {formats.length > 4 ? `${formats.length} Opsi (Scroll ↓)` : 'Semua Bebas Watermark'}
                  </span>
                </div>

                {/* Scrollable Format Container - Keeps layout balanced and prevents button cutoff */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[220px] md:max-h-[250px] overflow-y-auto p-1.5 neo-border-sm bg-[#FAFAFA] custom-scrollbar">
                  {formats.map((fmt) => {
                    const isSelected = (selectedFormat?.id || selectedFormat?.formatId) === (fmt.id || fmt.formatId);
                    return (
                      <button
                        key={fmt.id || fmt.formatId || fmt.label}
                        onClick={() => handleFormatSelect(fmt)}
                        className={`p-2.5 text-left neo-border flex flex-col justify-between transition-all relative ${
                          isSelected
                            ? 'bg-[#FFDE00] neo-shadow-sm scale-[1.01] -rotate-0.5 ring-2 ring-black'
                            : 'bg-white hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full mb-1">
                          <div className="flex items-center gap-1.5 truncate">
                            {fmt.type === 'video' && <Film className="w-3.5 h-3.5 shrink-0" />}
                            {fmt.type === 'audio' && <Music className="w-3.5 h-3.5 text-red-500 shrink-0" />}
                            {fmt.type === 'image' && <ImageIcon className="w-3.5 h-3.5 text-purple-500 shrink-0" />}
                            <span className="font-['Space_Grotesk'] text-xs font-black text-black truncate">
                              {fmt.label || 'Format Media'}
                            </span>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-black stroke-[3] shrink-0 ml-1" />}
                        </div>

                        <div className="flex items-center justify-between text-[11px] font-bold text-gray-700 mt-1">
                          <span className="truncate mr-1">{fmt.quality || 'HD'}</span>
                          <span className="bg-black text-white px-1.5 py-0.2 rounded text-[10px] shrink-0">
                            {fmt.size || 'Auto'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Actions: Huge Download Button + Copy Direct Link */}
            <div className="flex flex-col gap-3 pt-2">
              
              {/* Progress bar when downloading */}
              {isDownloading && (
                <div className="w-full bg-gray-100 neo-border h-6 overflow-hidden relative">
                  <div 
                    className="bg-[#00E599] h-full bg-striped-animated transition-all duration-200"
                    style={{ width: `${downloadProgress}%` }}
                  />
                </div>
              )}

              <button
                onClick={() => handleDownload()}
                disabled={isDownloading}
                className="w-full py-4 px-6 bg-[#FFDE00] neo-border-thick neo-shadow font-['Space_Grotesk'] text-lg md:text-xl font-black uppercase neo-btn flex items-center justify-center gap-2 hover:bg-[#ffea4f] active:scale-95"
              >
                {isDownloading ? (
                  <>
                    <span className="animate-spin text-xl">⏳</span>
                    <span>MENGUNDUH ({downloadProgress}%)...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-6 h-6 stroke-[3]" />
                    <span>DOWNLOAD {(selectedFormat?.quality || 'HD').toUpperCase()}</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyLink}
                  className="flex-1 py-2 px-3 bg-white neo-border font-['Space_Grotesk'] text-xs md:text-sm font-bold text-black neo-btn flex items-center justify-center gap-1.5"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedLink ? "Link Tersalin!" : "Salin Link Direct"}</span>
                </button>

                <a
                  href={selectedFormat?.url || resultData?.videoUrl || resultData?.url}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2 px-3 bg-[#00D1FF] neo-border font-['Space_Grotesk'] text-xs md:text-sm font-bold text-black neo-btn flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span className="hidden sm:inline">Buka Stream</span>
                </a>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
