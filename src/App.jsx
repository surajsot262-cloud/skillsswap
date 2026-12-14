import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { FocusBanner } from './components/FocusBanner.jsx';
import { Footer } from './components/Footer.jsx';
import { GeminiChatbox } from './components/GeminiChatbox.jsx';
import { Hero } from './components/Hero.jsx';
import { LiveStudyWallpaper } from './components/LiveStudyWallpaper.jsx';
import { Navbar } from './components/Navbar.jsx';
import { ResetModal } from './components/ResetModal.jsx';
import { RollNumberBanner } from './components/RollNumberBanner.jsx';
import { SelfTestModal } from './components/SelfTestModal.jsx';
import { SplashIntro } from './components/SplashIntro.jsx';
import { ToastContainer } from './components/ToastContainer.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { MarketplacePage } from './pages/MarketplacePage.jsx';
import { MentorDeskPage } from './pages/MentorDeskPage.jsx';
import { MySessionsPage } from './pages/MySessionsPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { WalletPage } from './pages/WalletPage.jsx';
import { StoreProvider, useStore } from './store/useStore.js';

function AppShell() {
  const { focusMode, wallpaperEnabled, wallpaperMood } = useStore();
  const [activeTab, setActiveTab] = useState('marketplace');
  const [resetOpen, setResetOpen] = useState(false);
  const [selfTestOpen, setSelfTestOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const marketplaceRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const isStudySession = activeTab === 'dashboard' || focusMode;
  const showWallpaper = isStudySession && wallpaperEnabled;

  // When Focus Mode turns on while viewing Marketplace or Mentor Desk, route to Dashboard
  useEffect(() => {
    if (focusMode && (activeTab === 'marketplace' || activeTab === 'mentor')) {
      setActiveTab('dashboard');
    }
  }, [focusMode, activeTab]);

  const scrollToMarketplace = () => {
    setActiveTab('marketplace');
    setTimeout(() => {
      marketplaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  return (
    <div
      className={`relative min-h-screen flex flex-col pt-9 text-slate-900 dark:text-slate-100 overflow-x-hidden ${
        showWallpaper ? 'bg-transparent' : 'bg-slate-50 dark:bg-slate-950'
      }`}
    >
      <LiveStudyWallpaper enabled={showWallpaper} mood={wallpaperMood} />
      <SplashIntro isOpen={showSplash} onComplete={() => setShowSplash(false)} />
      <RollNumberBanner />
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenReset={() => setResetOpen(true)}
      />

      <div className="relative z-20">
        <FocusBanner />
      </div>

      {activeTab === 'marketplace' && !focusMode && (
        <div className="relative z-10">
          <Hero onExplore={scrollToMarketplace} />
        </div>
      )}

      <main
        ref={marketplaceRef}
        className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {activeTab === 'marketplace' && (
              <MarketplacePage onGoToSessions={() => setActiveTab('sessions')} />
            )}
            {activeTab === 'dashboard' && (
              <DashboardPage
                onGoToProfile={() => setActiveTab('profile')}
                onGoToSessions={() => setActiveTab('sessions')}
                onGoToMarketplace={() => setActiveTab('marketplace')}
              />
            )}
            {activeTab === 'wallet' && <WalletPage />}
            {activeTab === 'sessions' && (
              <MySessionsPage
                onExploreMarketplace={() =>
                  setActiveTab(focusMode ? 'dashboard' : 'marketplace')
                }
              />
            )}
            {activeTab === 'mentor' && <MentorDeskPage />}
            {activeTab === 'profile' && <ProfilePage />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        onOpenSelfTests={() => setSelfTestOpen(true)}
        onReplayIntro={() => setShowSplash(true)}
      />

      <ToastContainer />
      <GeminiChatbox />
      <ResetModal isOpen={resetOpen} onClose={() => setResetOpen(false)} />
      <SelfTestModal isOpen={selfTestOpen} onClose={() => setSelfTestOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </MotionConfig>
  );
}
