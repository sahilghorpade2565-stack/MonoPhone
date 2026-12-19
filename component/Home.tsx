
import React from 'react';
import { APPS } from '../constants';
import { ViewState } from '../types';

interface HomeProps {
  onNavigate: (view: ViewState) => void;
  sessionMessage: string | null;
}

const Home: React.FC<HomeProps> = ({ onNavigate, sessionMessage }) => {
  return (
    <div className="h-full flex flex-col justify-between px-12 py-20 relative">
      <button 
        onClick={() => onNavigate('search')}
        className="absolute top-8 right-10 text-zinc-800 hover:text-zinc-400 transition-colors"
        aria-label="Search"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
      </button>

      <div className="space-y-2 mt-2">
        <h1 className="text-white text-4xl font-extralight tracking-tight">Focus.</h1>
        <p className="text-zinc-700 text-[9px] tracking-[0.4em] uppercase font-bold">Intentional System</p>
      </div>

      {sessionMessage && (
        <div className="absolute top-40 left-12 animate-snap">
          <p className="text-zinc-500 text-[10px] uppercase tracking-widest font-bold">
            {sessionMessage}
          </p>
        </div>
      )}

      <div className="flex flex-col space-y-12">
        {APPS.map((app) => (
          <button
            key={app.id}
            onClick={() => onNavigate(app.id)}
            className="text-left text-xl font-light text-zinc-600 hover:text-white transition-all transform hover:translate-x-1 tracking-wide"
          >
            {app.label.toLowerCase()}
          </button>
        ))}
      </div>

      <div className="pt-12 border-t border-zinc-900/40 flex flex-col space-y-5">
        <p className="text-zinc-800 text-[10px] tracking-[0.2em] leading-relaxed uppercase font-medium max-w-[200px]">
          Presence is the ultimate luxury.
        </p>
        <span className="text-zinc-900 text-[8px] uppercase tracking-[0.5em] font-black">Tap home bar to sleep</span>
      </div>
    </div>
  );
};

export default Home;
