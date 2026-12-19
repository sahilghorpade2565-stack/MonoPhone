
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { APPS } from '../constants';
import { ViewState } from '../types';

interface SearchViewProps {
  onNavigate: (view: ViewState) => void;
  onBack: () => void;
}

const SEARCH_DATA = [
  ...APPS.map(app => ({ id: app.id, label: app.label, type: 'app' })),
  { id: 'calls', label: 'Mom', type: 'contact' },
  { id: 'calls', label: 'Sarah Miller', type: 'contact' },
  { id: 'calls', label: 'Janice', type: 'contact' },
  { id: 'calls', label: 'Office', type: 'contact' },
  { id: 'calls', label: 'Project Lead', type: 'contact' },
  { id: 'calls', label: 'Dr. Aris', type: 'contact' },
  { id: 'notes', label: 'Morning thoughts', type: 'note' },
  { id: 'notes', label: 'Project specifications', type: 'note' },
  { id: 'notes', label: 'Grocery list', type: 'note' },
  { id: 'notes', label: 'Obsidian reflections', type: 'note' },
];

const SearchView: React.FC<SearchViewProps> = ({ onNavigate, onBack }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return SEARCH_DATA.filter(item => 
      item.label.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 8);
  }, [query]);

  return (
    <div className="h-full flex flex-col px-10 pt-10">
      <div className="flex items-center gap-4 border-b border-zinc-900 pb-4">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-600">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input 
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search..."
          className="bg-transparent border-none text-white focus:ring-0 w-full font-light text-xl placeholder:text-zinc-800"
        />
      </div>

      <div className="flex-1 mt-6 overflow-y-auto custom-scroll">
        {results.length > 0 ? (
          <div className="space-y-6">
            {results.map((result, idx) => (
              <button
                key={`${result.label}-${idx}`}
                onClick={() => onNavigate(result.id as ViewState)}
                className="w-full text-left flex justify-between items-center group"
              >
                <div className="flex flex-col">
                  <span className="text-lg font-light text-zinc-300 group-hover:text-white transition-colors">
                    {result.label}
                  </span>
                  <span className="text-[8px] uppercase tracking-widest text-zinc-700 font-bold">
                    {result.type}
                  </span>
                </div>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-800 group-hover:text-zinc-500">
                  <line x1="7" y1="17" x2="17" y2="7"></line>
                  <polyline points="7 7 17 7 17 17"></polyline>
                </svg>
              </button>
            ))}
          </div>
        ) : query.trim() ? (
          <p className="text-zinc-800 text-[10px] uppercase tracking-widest mt-4">No results found.</p>
        ) : (
          <div className="space-y-4">
            <p className="text-zinc-700 text-[9px] uppercase tracking-[0.3em] font-bold">Common</p>
            <div className="flex flex-wrap gap-3">
              {['calls', 'notes', 'focus'].map(tag => (
                <button 
                  key={tag}
                  onClick={() => onNavigate(tag as ViewState)}
                  className="px-3 py-1 border border-zinc-900 rounded-full text-zinc-600 text-[10px] hover:border-zinc-700 hover:text-zinc-400"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="py-8 border-t border-zinc-900/50 mt-4 flex justify-between items-center">
        <button onClick={onBack} className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.4em] hover:text-white">
          Cancel
        </button>
        <span className="text-zinc-900 text-[9px] uppercase tracking-[0.5em] font-bold">
          Global Search
        </span>
      </div>
    </div>
  );
};

export default SearchView;
