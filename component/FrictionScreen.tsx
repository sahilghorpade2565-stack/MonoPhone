
import React, { useState, useEffect } from 'react';
import { FRICTION_DELAY } from '../constants';

interface FrictionScreenProps {
  onComplete: () => void;
  onCancel: () => void;
}

const FrictionScreen: React.FC<FrictionScreenProps> = ({ onComplete, onCancel }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const totalMs = FRICTION_DELAY * 1000;
    const intervalMs = 100;
    const step = (intervalMs / totalMs) * 100;

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + step;
      });
    }, intervalMs);
    
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-full flex flex-col items-center justify-center p-14 text-center">
      <div className="space-y-16 w-full max-w-xs">
        <div className="space-y-4">
          <p className="text-white text-xl font-light tracking-tight">
            Is this worth your time?
          </p>
          <p className="text-zinc-600 text-[10px] tracking-[0.2em] uppercase font-bold leading-relaxed">
            Wait. Decide. Intentionality is the priority.
          </p>
        </div>
        
        <div className="w-full h-[1px] bg-zinc-900 relative">
          <div 
            className="absolute top-0 left-0 h-[2px] -top-[0.5px] bg-white transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex flex-col gap-6 items-center">
          {progress >= 100 ? (
            <button 
              onClick={onComplete}
              className="text-white text-[10px] tracking-[0.5em] uppercase font-bold border border-zinc-800 px-10 py-4 rounded-full hover:bg-white hover:text-black transition-all"
            >
              Continue
            </button>
          ) : (
             <div className="h-12 flex items-center justify-center">
                <span className="text-zinc-700 text-[9px] tracking-[0.3em] uppercase animate-pulse font-bold">Reflecting...</span>
             </div>
          )}

          <button 
            onClick={onCancel}
            className="text-zinc-600 text-[9px] tracking-widest uppercase hover:text-white py-2 font-bold"
          >
            I'll stop here
          </button>
        </div>
      </div>
    </div>
  );
};

export default FrictionScreen;
