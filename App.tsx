
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ViewState, UsageData } from './types';
import { STORAGE_KEY, APPS, FRICTION_DELAY, APP_TIME_LIMIT_DEFAULT, UTILITIES_SESSION_LIMIT, TYPICAL_DAILY_USAGE } from './constants';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import FocusMode from './components/FocusMode';
import AppView from './components/AppView';
import FrictionScreen from './components/FrictionScreen';
import SearchView from './components/SearchView';
import LockScreen from './components/LockScreen';
import SettingsView from './components/SettingsView';
import UtilitiesView from './components/UtilitiesView';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [targetView, setTargetView] = useState<ViewState | null>(null);
  const [isDeviceLocked, setIsDeviceLocked] = useState(true);
  const [isFocusActive, setIsFocusActive] = useState(false);
  const [isSilentMode, setIsSilentMode] = useState(false);
  const [isDND, setIsDND] = useState(false);
  const [appTimeLimit, setAppTimeLimit] = useState(APP_TIME_LIMIT_DEFAULT);
  
  const [utilitiesSessionTime, setUtilitiesSessionTime] = useState(UTILITIES_SESSION_LIMIT);
  const [sessionEndedMessage, setSessionEndedMessage] = useState<string | null>(null);

  const [usage, setUsage] = useState<UsageData>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const now = new Date();
        const last = new Date(parsed.lastUpdated);
        if (now.toDateString() !== last.toDateString()) {
          return { screenTimeToday: 0, timeSaved: TYPICAL_DAILY_USAGE, lastUpdated: Date.now() };
        }
        return parsed;
      } catch (e) {
        return { screenTimeToday: 0, timeSaved: TYPICAL_DAILY_USAGE, lastUpdated: Date.now() };
      }
    }
    return { screenTimeToday: 0, timeSaved: TYPICAL_DAILY_USAGE, lastUpdated: Date.now() };
  });

  const [isLocked, setIsLocked] = useState(false);
  const appStartTimeRef = useRef<number | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(usage));
  }, [usage]);

  const isUtilitiesDomain = (view: ViewState) => 
    ['utilities', 'notes', 'social', 'dashboard', 'settings'].includes(view);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!isDeviceLocked) {
        setUsage(prev => ({
          ...prev,
          screenTimeToday: prev.screenTimeToday + 1,
          timeSaved: Math.max(0, TYPICAL_DAILY_USAGE - (prev.screenTimeToday + 1)),
          lastUpdated: Date.now()
        }));

        if (isUtilitiesDomain(currentView)) {
          setUtilitiesSessionTime(prev => {
            if (prev <= 1) {
              setCurrentView('home');
              setSessionEndedMessage("Utilities session ended");
              return UTILITIES_SESSION_LIMIT;
            }
            return prev - 1;
          });
        }

        if (appStartTimeRef.current !== null && !isUtilitiesDomain(currentView) && currentView !== 'home') {
          const elapsed = (Date.now() - appStartTimeRef.current) / 1000;
          if (elapsed > appTimeLimit && currentView === 'messages') {
            setIsLocked(true);
          }
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [currentView, isDeviceLocked, appTimeLimit]);

  const navigateTo = useCallback((view: ViewState) => {
    setSessionEndedMessage(null);

    if (view === 'home') {
      setCurrentView('home');
      setTargetView(null);
      setIsLocked(false);
      appStartTimeRef.current = null;
      if (isUtilitiesDomain(currentView)) {
        setUtilitiesSessionTime(UTILITIES_SESSION_LIMIT);
      }
      return;
    }

    if (view === 'search') {
      setCurrentView('search');
      return;
    }

    if (view === 'focus') {
      setIsFocusActive(true);
      setCurrentView('focus');
      return;
    }

    if (view === 'utilities' && !isUtilitiesDomain(currentView)) {
      setUtilitiesSessionTime(UTILITIES_SESSION_LIMIT);
    }

    const nonEssential = ['messages', 'social', 'notes'].includes(view);

    if (nonEssential) {
      setTargetView(view);
      setCurrentView('friction');
    } else {
      setCurrentView(view);
      if (view === 'messages') {
        appStartTimeRef.current = Date.now();
      }
    }
  }, [currentView]);

  const handleExitFocus = useCallback(() => {
    setIsFocusActive(false);
    navigateTo('home');
  }, [navigateTo]);

  const completeFriction = useCallback(() => {
    if (targetView) {
      setCurrentView(targetView);
      if (targetView === 'messages') {
        appStartTimeRef.current = Date.now();
      }
      setTargetView(null);
    }
  }, [targetView]);

  const handleBack = useCallback(() => {
    if (['dashboard', 'settings', 'notes', 'social'].includes(currentView)) {
      setCurrentView('utilities');
    } else {
      navigateTo('home');
    }
  }, [currentView, navigateTo]);

  return (
    <div className="flex items-center justify-center h-screen w-screen bg-[#050505] text-white overflow-hidden">
      <div className="phone-frame relative w-full max-w-sm h-full max-h-[760px] rounded-[3rem] border border-zinc-900 overflow-hidden flex flex-col bg-black">
        
        {isDeviceLocked && (
          <LockScreen 
            isFocusActive={isFocusActive} 
            onUnlock={() => setIsDeviceLocked(false)} 
          />
        )}

        <div className="h-14 w-full flex items-end justify-between px-10 pb-2 text-[10px] font-semibold tracking-widest text-zinc-600 pointer-events-none z-10">
          <div className="flex gap-2 items-center">
            <span>5G</span>
            {(isSilentMode || isDND) && (
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-700">
                <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path>
                <path d="M15 9l-6 6"></path>
                <path d="M9 9l6 6"></path>
              </svg>
            )}
          </div>
          <div className="text-zinc-500 font-bold">
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="flex gap-1 items-center">
            <span>88%</span>
            <div className="w-4 h-2 border border-zinc-800 rounded-[1px] relative">
              <div className="absolute left-0 top-0 h-full bg-zinc-700" style={{ width: '88%' }}></div>
            </div>
          </div>
        </div>

        <main className="flex-1 overflow-hidden relative">
          <div key={currentView} className="h-full w-full animate-snap">
            {currentView === 'home' && (
              <Home 
                onNavigate={navigateTo} 
                sessionMessage={sessionEndedMessage}
              />
            )}
            {currentView === 'dashboard' && (
              <Dashboard 
                usage={usage} 
                onBack={handleBack} 
                timeLeft={utilitiesSessionTime} 
              />
            )}
            {currentView === 'focus' && <FocusMode onBack={handleExitFocus} />}
            {currentView === 'friction' && <FrictionScreen onComplete={completeFriction} onCancel={() => navigateTo('home')} />}
            {currentView === 'search' && <SearchView onNavigate={navigateTo} onBack={() => navigateTo('home')} />}
            {currentView === 'settings' && (
              <SettingsView 
                onBack={handleBack}
                isFocusActive={isFocusActive}
                setIsFocusActive={setIsFocusActive}
                isSilentMode={isSilentMode}
                setIsSilentMode={setIsSilentMode}
                appTimeLimit={appTimeLimit}
                setAppTimeLimit={setAppTimeLimit}
                timeLeft={utilitiesSessionTime}
              />
            )}
            {currentView === 'utilities' && (
              <UtilitiesView 
                onBack={() => navigateTo('home')}
                onNavigate={navigateTo}
                isDND={isDND}
                setIsDND={setIsDND}
                timeLeft={utilitiesSessionTime}
              />
            )}
            
            {['calls', 'messages', 'notes', 'social'].includes(currentView) && (
              <AppView 
                id={currentView} 
                isLocked={isLocked} 
                onBack={handleBack} 
                timeLeft={isUtilitiesDomain(currentView) ? utilitiesSessionTime : undefined}
              />
            )}
          </div>
        </main>

        <div className="h-12 w-full flex items-center justify-center pb-4">
          <button 
            onClick={() => {
              if (currentView === 'home') {
                setIsDeviceLocked(true);
              } else {
                navigateTo('home');
              }
            }}
            className="w-16 h-[3px] bg-zinc-900 hover:bg-zinc-400 rounded-full transition-colors active:bg-white"
            aria-label="Home / Lock"
          />
        </div>
      </div>
    </div>
  );
};

export default App;
