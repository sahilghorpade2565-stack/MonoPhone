
import React from 'react';

interface SettingsViewProps {
  onBack: () => void;
  isFocusActive: boolean;
  setIsFocusActive: (active: boolean) => void;
  isSilentMode: boolean;
  setIsSilentMode: (silent: boolean) => void;
  appTimeLimit: number;
  setAppTimeLimit: (limit: number) => void;
  timeLeft: number;
}

const SettingsView: React.FC<SettingsViewProps> = ({
  onBack,
  isFocusActive,
  setIsFocusActive,
  isSilentMode,
  setIsSilentMode,
  appTimeLimit,
  setAppTimeLimit,
  timeLeft
}) => {
  return (
    <div className="h-full flex flex-col px-10 pt-8 overflow-y-auto custom-scroll">
      <header className="mb-10">
        <h2 className="text-white text-2xl font-extralight tracking-tight">System</h2>
        <p className="text-zinc-600 text-[9px] uppercase tracking-[0.3em] font-bold">Preferences and Philosophy</p>
      </header>

      <div className="flex-1 flex flex-col space-y-12">
        <section className="space-y-4">
          <button 
            onClick={() => setIsFocusActive(!isFocusActive)}
            className="w-full flex justify-between items-center group"
          >
            <span className="text-lg font-light text-zinc-300 group-hover:text-white transition-colors">Focus Mode</span>
            <span className={`text-[10px] uppercase tracking-widest font-bold ${isFocusActive ? 'text-white' : 'text-zinc-800'}`}>
              {isFocusActive ? 'Active' : 'Disabled'}
            </span>
          </button>
          <p className="text-zinc-700 text-[9px] uppercase tracking-widest leading-relaxed">
            Mutes all signals. Prioritizes presence over data.
          </p>
        </section>

        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-lg font-light text-zinc-300">App Limit</span>
            <div className="flex gap-4">
              {[300, 600, 900].map((limit) => (
                <button
                  key={limit}
                  onClick={() => setAppTimeLimit(limit)}
                  className={`text-[10px] uppercase tracking-widest font-bold transition-colors ${appTimeLimit === limit ? 'text-white' : 'text-zinc-800'}`}
                >
                  {limit / 60}m
                </button>
              ))}
            </div>
          </div>
          <p className="text-zinc-700 text-[9px] uppercase tracking-widest leading-relaxed">
            Automatic suspension of non-essential activities.
          </p>
        </section>

        <section className="space-y-4">
          <button 
            onClick={() => setIsSilentMode(!isSilentMode)}
            className="w-full flex justify-between items-center group"
          >
            <span className="text-lg font-light text-zinc-300 group-hover:text-white transition-colors">Silent Mode</span>
            <span className={`text-[10px] uppercase tracking-widest font-bold ${isSilentMode ? 'text-white' : 'text-zinc-800'}`}>
              {isSilentMode ? 'On' : 'Off'}
            </span>
          </button>
          <p className="text-zinc-700 text-[9px] uppercase tracking-widest leading-relaxed">
            Haptic and auditory signals are suppressed.
          </p>
        </section>

        <section className="space-y-4 border-t border-zinc-900/50 pt-8 pb-12">
          <span className="text-zinc-500 text-[10px] uppercase tracking-[0.2em] font-bold">About Monophone</span>
          <p className="text-zinc-500 text-sm font-light leading-relaxed italic">
            "MonoPhone is a rejection of the attention economy. It is designed to reclaim the human capacity for deep thought and presence by introducing intentional friction and removing digital noise."
          </p>
        </section>
      </div>

      <footer className="mt-auto py-8 border-t border-zinc-900/50 flex flex-col items-center bg-black sticky bottom-0">
        {timeLeft <= 60 && (
           <p className="text-zinc-500 text-[8px] uppercase tracking-[0.3em] font-bold mb-4 animate-pulse">
             1 minute remaining
           </p>
        )}
        <div className="flex justify-between w-full items-center">
          <button onClick={onBack} className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.4em] hover:text-white">
            Back
          </button>
          <span className="text-zinc-900 text-[9px] uppercase tracking-[0.5em] font-bold">Settings v1.0</span>
        </div>
      </footer>
    </div>
  );
};

export default SettingsView;
