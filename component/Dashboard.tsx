
import React from 'react';
import { UsageData } from '../types';

interface DashboardProps {
  usage: UsageData;
  onBack: () => void;
  timeLeft: number;
}

const Dashboard: React.FC<DashboardProps> = ({ usage, onBack, timeLeft }) => {
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <div className="h-full p-12 flex flex-col justify-center space-y-16">
      <div className="space-y-2">
        <h2 className="text-white text-2xl font-extralight tracking-tight">Wellbeing</h2>
        <p className="text-zinc-600 text-[9px] uppercase tracking-[0.3em] font-bold">Biometric digital report</p>
      </div>

      <section className="space-y-12">
        <div className="space-y-2">
          <span className="block text-zinc-500 text-[10px] uppercase tracking-[0.2em] font-bold">Active interaction</span>
          <span className="text-5xl font-extralight text-white tracking-tighter">{formatTime(usage.screenTimeToday)}</span>
        </div>
        
        <div className="space-y-4">
          <div className="flex justify-between items-end">
            <span className="text-zinc-500 text-[10px] uppercase tracking-[0.2em] font-bold">Reclaimed lifecycle</span>
            <span className="text-white text-sm font-light">{formatTime(usage.timeSaved)}</span>
          </div>
          <div className="w-full h-[1px] bg-zinc-900">
            <div 
              className="h-full bg-zinc-400" 
              style={{ width: `${Math.min(100, (usage.timeSaved / 14400) * 100)}%` }}
            ></div>
          </div>
        </div>
      </section>

      <div className="p-6 bg-zinc-950/50 rounded-2xl border border-zinc-900/50">
        <p className="text-zinc-400 text-[11px] leading-relaxed font-light italic">
          "The greatest gift you can give someone is your undivided attention." 
          <span className="block mt-2 text-zinc-700 not-italic uppercase font-bold tracking-tighter">— Seneca (attributed)</span>
        </p>
      </div>
      
      <div className="flex flex-col items-center">
        {timeLeft <= 60 && (
           <p className="text-zinc-500 text-[8px] uppercase tracking-[0.3em] font-bold mb-4 animate-pulse">
             1 minute remaining
           </p>
        )}
        <button 
          onClick={onBack}
          className="text-white text-[10px] tracking-[0.4em] uppercase hover:text-zinc-400 transition-colors font-bold"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
