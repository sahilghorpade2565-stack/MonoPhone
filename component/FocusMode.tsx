
import React, { useState, useEffect } from 'react';

interface FocusModeProps {
  onBack: () => void;
}

const FocusMode: React.FC<FocusModeProps> = ({ onBack }) => {
  const [timeLeft, setTimeLeft] = useState(1500);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-12 bg-black relative">
      {/* Background Zen Element */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-64 h-64 border border-zinc-900 rounded-full breathe"></div>
        <div className="absolute w-48 h-48 border border-zinc-900 rounded-full breathe" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="text-center z-10">
        <h2 className="text-zinc-500 text-[11px] tracking-[0.6em] uppercase mb-16 font-bold">Silence Mode</h2>
        <span className="text-7xl font-thin tracking-widest text-white block mb-4">
          {formatTime(timeLeft)}
        </span>
        <div className="flex items-center justify-center gap-2">
           <div className="w-1 h-1 bg-green-900 rounded-full"></div>
           <p className="text-zinc-600 text-[9px] uppercase tracking-[0.3em] font-medium">Deep Work Active</p>
        </div>
      </div>
      
      <div className="mt-28 z-10">
        <button 
          onClick={onBack}
          className="text-zinc-400 text-[10px] tracking-[0.3em] uppercase font-bold hover:text-white transition-all border border-zinc-800 px-10 py-3 rounded-full hover:bg-zinc-900"
        >
          Cancel Focus
        </button>
      </div>
    </div>
  );
};

export default FocusMode;
