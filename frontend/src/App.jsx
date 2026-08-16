import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import BackgroundShader from './components/BackgroundShader';
import MarqueeBanner from './components/MarqueeBanner';
import HeroSection from './components/HeroSection';
import DownloadProgress from './components/DownloadProgress';
import ResultCard from './components/ResultCard';
import PlatformGrid from './components/PlatformGrid';
import StepGuide from './components/StepGuide';
import FeaturesGrid from './components/FeaturesGrid';
import FAQSection from './components/FAQSection';
import Footer from './components/Footer';
import GuideModal from './components/GuideModal';
import DonasiModal from './components/DonasiModal';
import HistoryDrawer from './components/HistoryDrawer';
import ToastNotification from './components/ToastNotification';
import SectionNavigator from './components/SectionNavigator';
import IntroLoader from './components/IntroLoader';
import ErrorBoundary from './components/ErrorBoundary';
import { parseVideoDetails } from './utils/platforms';
import { sounds } from './utils/audio';
import { fetchMediaInfo } from './utils/api';

export default function App() {
  const [isIntroDone, setIsIntroDone] = useState(false);
  const [revealStage, setRevealStage] = useState(0); // 0: Blank canvas, 1: Nav, 2: Marquee, 3: Title, 4: Input, 5: Samples, 6: All Done

  const [url, setUrl] = useState('');
  const [detectedPlatform, setDetectedPlatform] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [resultData, setResultData] = useState(null);
  
  // Modals state
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isDonateOpen, setIsDonateOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  
  // History State
  const [historyList, setHistoryList] = useState(() => {
    try {
      const saved = localStorage.getItem('sikat_download_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sound Mute State
  const [isMuted, setIsMuted] = useState(() => {
    return localStorage.getItem('sikat_sound_muted') === 'true';
  });

  // Toast Notification State
  const [toast, setToast] = useState(null);

  // PWA Install State
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
      console.log('⚡ [PWA] beforeinstallprompt event captured');
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setIsAppInstalled(true);
      sounds.playSuccess();
      showToast('🎉 Sikat Video! berhasil diinstall sebagai aplikasi!');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!installPrompt) {
      showToast('📱 Klik titik tiga/menu browser lalu pilih "Tambahkan ke Layar Utama" / "Install Aplikasi".');
      return;
    }
    sounds.playBoing();
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
      showToast('🎉 Memasang Sikat Video! ke perangkat kamu...');
    }
  };

  // Orchestrate the staged pop-up entrance with audio pops after intro completes
  const handleIntroFinish = useCallback(() => {
    setIsIntroDone(true);
    setRevealStage(0); // Start with clean canvas

    const t1 = setTimeout(() => {
      setRevealStage(1);
      sounds.playPop(420);
    }, 150);

    const t2 = setTimeout(() => {
      setRevealStage(2);
      sounds.playPop(500);
    }, 380);

    const t3 = setTimeout(() => {
      setRevealStage(3);
      sounds.playPop(600);
    }, 640);

    const t4 = setTimeout(() => {
      setRevealStage(4);
      sounds.playPop(720);
    }, 920);

    const t5 = setTimeout(() => {
      setRevealStage(5);
      sounds.playPop(840);
    }, 1200);

    const t6 = setTimeout(() => {
      setRevealStage(6);
      sounds.playSuccess();
    }, 1480);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      clearTimeout(t6);
    };
  }, []);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3500);
  };

  const handleToggleSound = () => {
    const muted = sounds.toggleMute();
    setIsMuted(muted);
    showToast(muted ? "Suara dinonaktifkan 🔇" : "Efek Suara Aktif 🔊");
    return muted;
  };

  const handleSikat = async (inputUrl, forcedPlatform = null) => {
    const targetUrl = (inputUrl || url).trim();
    if (!targetUrl) {
      showToast("Harap tempel tautan video terlebih dahulu!");
      return;
    }

    setIsLoading(true);
    setResultData(null);
    sounds.playBoing();

    try {
      // Call real backend API
      const realData = await fetchMediaInfo(targetUrl);
      setResultData(realData);
      setIsLoading(false);
      sounds.playSuccess();

      setTimeout(() => {
        const el = document.getElementById('result-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
    } catch (err) {
      console.error('API fetch failed:', err);
      setIsLoading(false);
      sounds.playPop(180);
      showToast("❌ " + (err.message || "Gagal memproses link video. Periksa kembali link kamu."));
    }
  };

  const handleReset = () => {
    setResultData(null);
    setUrl('');
    setDetectedPlatform(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToHistory = (item) => {
    setHistoryList((prev) => [item, ...prev.slice(0, 19)]);
  };

  const handleRemoveHistoryItem = (id) => {
    sounds.playPop(250);
    setHistoryList((prev) => prev.filter((i) => i.id !== id));
  };

  const handleClearHistory = () => {
    setHistoryList([]);
  };

  const handleSelectPlatformFromGrid = (platform) => {
    setUrl(platform.sampleUrl);
    setDetectedPlatform(platform);
    
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
      handleSikat(platform.sampleUrl, platform);
    }, 350);
  };

  const scrollToPlatforms = () => {
    const hero = document.getElementById('hero-section');
    const heroH = hero ? hero.offsetHeight : (window.innerHeight - 78);
    window.scrollTo({
      top: heroH,
      behavior: 'smooth'
    });
  };

  return (
    <div className="min-h-screen flex flex-col justify-between relative bg-[#f9f9f9] text-[#1b1b1b] selection:bg-[#FFDE00] selection:text-black">
      
      {/* Dynamic Intro Cinematic Preloader with pure smooth fade-out */}
      {!isIntroDone && (
        <IntroLoader onFinish={handleIntroFinish} />
      )}

      {/* Interactive WebGL Shader Canvas Background */}
      <BackgroundShader />

      {/* Side Section Stacking Mini-Map Navigator (Always Visible & Interactive) */}
      <SectionNavigator />

      {/* Top Navigation Bar */}
      <Navbar
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenDonate={() => setIsDonateOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        historyCount={historyList.length}
        isMuted={isMuted}
        onToggleSound={handleToggleSound}
        onScrollToPlatforms={scrollToPlatforms}
        onInstallPwa={handleInstallPwa}
      />

      {/* High-Impact Marquee Banner */}
      <div className={revealStage >= 2 ? 'pop-entrance-top' : 'invisible'}>
        <MarqueeBanner />
      </div>

      {/* Main Stacking Sections Container - DIRECT CHILDREN FOR STICKY STACKING */}
      <main className="flex-1 w-full relative overflow-visible">
        
        {/* Layer 1: Hero Section */}
        <HeroSection
          url={url}
          setUrl={setUrl}
          onSikat={handleSikat}
          isLoading={isLoading}
          detectedPlatform={detectedPlatform}
          setDetectedPlatform={setDetectedPlatform}
          revealStage={revealStage}
        />

        {/* Dynamic Loading Progress Bar */}
        {isLoading && (
          <div className="sticky top-[86px] z-15 w-full bg-white py-6 border-y-[4px] border-black stack-shadow">
            <DownloadProgress />
          </div>
        )}

        {/* Video Result Card */}
        {resultData && !isLoading && (
          <div id="result-section" className="relative z-20 w-full bg-[#FFFDEB] py-8 border-y-[4px] border-black stack-shadow">
            <ErrorBoundary onReset={handleReset}>
              <ResultCard
                resultData={resultData}
                onReset={handleReset}
                onAddToHistory={handleAddToHistory}
                onShowToast={showToast}
              />
            </ErrorBoundary>
          </div>
        )}

        {/* Layer 2: Supported Platforms Showcase */}
        <PlatformGrid onSelectPlatform={handleSelectPlatformFromGrid} />

        {/* Layer 3: Step Guide "GAMPANG BANGET!" */}
        <StepGuide onTryNow={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

        {/* Layer 4: Feature Highlights Grid */}
        <FeaturesGrid />

        {/* Layer 5: Interactive FAQ Accordion */}
        <FAQSection />

        {/* Layer 6 & 7: Tentang Kami & Footer */}
        <Footer
          onOpenGuide={() => setIsGuideOpen(true)}
          onOpenDonate={() => setIsDonateOpen(true)}
        />

      </main>

      {/* Modals & Drawers */}
      <GuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      <DonasiModal
        isOpen={isDonateOpen}
        onClose={() => setIsDonateOpen(false)}
        onShowToast={showToast}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        historyList={historyList}
        onClearHistory={handleClearHistory}
        onRemoveItem={handleRemoveHistoryItem}
        onShowToast={showToast}
      />

      {/* Floating Toast Notification */}
      <ToastNotification
        toast={toast}
        onClose={() => setToast(null)}
      />

    </div>
  );
}
