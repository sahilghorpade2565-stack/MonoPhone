
import React, { useState, useEffect } from 'react';

interface LockScreenProps {
  onUnlock: () => void;
  isFocusActive: boolean;
}

const LockScreen: React.FC<LockScreenProps> = ({ onUnlock, isFocusActive }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateString = time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-between py-24 px-12 animate-snap">
      <div className="flex flex-col items-center space-y-4 pt-12">
        <h1 className="text-7xl font-extralight tracking-tighter text-white">
          {timeString}
        </h1>
        <p className="text-zinc-600 text-[10px] uppercase tracking-[0.4em] font-bold">
          {dateString}
        </p>
      </div>

      <div className="flex flex-col items-center space-y-12">
        {isFocusActive && (
          <div className="flex flex-col items-center space-y-2 opacity-60">
            <div className="w-1 h-1 bg-green-900 rounded-full mb-2"></div>
            <p className="text-zinc-400 text-sm font-light italic">The world can wait.</p>
            <span className="text-zinc-800 text-[8px] uppercase tracking-[0.3em] font-bold">Focus active</span>
          </div>
        )}

        <button 
          onClick={onUnlock}
          className="group flex flex-col items-center space-y-4"
        >
          <div className="w-8 h-[1px] bg-zinc-800 group-hover:bg-zinc-400 transition-colors"></div>
          <span className="text-zinc-700 text-[10px] uppercase tracking-[0.5em] font-bold group-hover:text-white transition-colors">
            Unlock
          </span>
        </button>
      </div>

      <div className="absolute bottom-8 text-[9px] text-zinc-900 uppercase tracking-widest font-bold">
        Monophone OS
      </div>
    </div>
  );
};

export default LockScreen;
