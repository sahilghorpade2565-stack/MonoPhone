
import React, { useState, useEffect } from 'react';
import { ViewState } from '../types';

interface UtilitiesViewProps {
  onBack: () => void;
  onNavigate: (view: ViewState) => void;
  isDND: boolean;
  setIsDND: (dnd: boolean) => void;
  timeLeft: number;
}

type UtilitySection = 'main' | 'clock' | 'calendar' | 'battery' | 'dnd';

const REMINDERS_KEY = 'monophone_reminders_v1';
const ALARM_KEY = 'monophone_alarm_v1';

const UtilitiesView: React.FC<UtilitiesViewProps> = ({ onBack, onNavigate, isDND, setIsDND, timeLeft }) => {
  const [section, setSection] = useState<UtilitySection>('main');
  const [time, setTime] = useState(new Date());
  
  const [alarm, setAlarm] = useState(() => {
    const saved = localStorage.getItem(ALARM_KEY);
    return saved ? JSON.parse(saved) : { time: '08:00', active: false };
  });

  const [reminders, setReminders] = useState<string[]>(() => {
    const saved = localStorage.getItem(REMINDERS_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [newReminder, setNewReminder] = useState('');

  const [batteryLevel, setBatteryLevel] = useState(88);
  const [isCharging, setIsCharging] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem(ALARM_KEY, JSON.stringify(alarm));
  }, [alarm]);

  useEffect(() => {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
  }, [reminders]);

  const addReminder = () => {
    if (!newReminder.trim()) return;
    setReminders([...reminders, newReminder.trim()]);
    setNewReminder('');
  };

  const removeReminder = (index: number) => {
    setReminders(reminders.filter((_, i) => i !== index));
  };

  const toggleAlarm = () => {
    setAlarm({ ...alarm, active: !alarm.active });
  };

  const changeAlarmTime = () => {
    const newTime = prompt("Set alarm time (HH:MM):", alarm.time);
    if (newTime && /^([01]\d|2[0-3]):?([0-5]\d)$/.test(newTime)) {
      setAlarm({ ...alarm, time: newTime });
    }
  };

  const renderMain = () => (
    <div className="flex flex-col space-y-12 pt-6">
      <header className="mb-2">
        <h2 className="text-white text-2xl font-extralight tracking-tight">Utilities</h2>
        <p className="text-zinc-700 text-[9px] uppercase tracking-[0.3em] font-bold">System Infrastructure</p>
      </header>

      <div className="flex flex-col space-y-7">
        <div className="space-y-4">
          <p className="text-[8px] text-zinc-800 uppercase tracking-widest font-black">Core</p>
          <div className="flex flex-col space-y-4">
            {[
              { id: 'clock', label: 'Clock & Alarm', detail: alarm.active ? `Alarm: ${alarm.time}` : 'Muted' },
              { id: 'calendar', label: 'Calendar', detail: `${reminders.length} tasks` },
              { id: 'battery', label: 'Battery', detail: `${batteryLevel}%` },
              { id: 'dnd', label: 'Silence', detail: isDND ? 'Active' : 'Off' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setSection(item.id as UtilitySection)}
                className="w-full text-left group flex justify-between items-end border-b border-zinc-900/40 pb-4"
              >
                <span className="text-lg font-light text-zinc-500 group-hover:text-white transition-colors">{item.label}</span>
                <span className="text-zinc-800 text-[8px] uppercase tracking-widest font-bold">{item.detail}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 pt-4">
          <p className="text-[8px] text-zinc-800 uppercase tracking-widest font-black">Management</p>
          <div className="flex flex-col space-y-4">
            {[
              { id: 'notes', label: 'Notes', detail: 'Knowledge' },
              { id: 'social', label: 'Social', detail: 'External' },
              { id: 'dashboard', label: 'Wellbeing', detail: 'Biometrics' },
              { id: 'settings', label: 'Settings', detail: 'Parameters' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id as ViewState)}
                className="w-full text-left group flex justify-between items-end border-b border-zinc-900/40 pb-4"
              >
                <span className="text-lg font-light text-zinc-500 group-hover:text-white transition-colors">{item.label}</span>
                <span className="text-zinc-800 text-[8px] uppercase tracking-widest font-bold">{item.detail}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderClock = () => (
    <div className="flex flex-col h-full pt-4">
      <h3 className="text-zinc-600 text-[9px] uppercase tracking-[0.3em] font-bold mb-10">Clock & Alarm</h3>
      <div className="flex flex-col items-center py-10 border-b border-zinc-900/50">
        <span className="text-7xl font-extralight text-white tracking-tighter mb-4">
          {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
        </span>
        <span className="text-zinc-700 text-[10px] uppercase tracking-[0.4em] font-bold">Current Intent</span>
      </div>

      <div className="py-10 flex flex-col space-y-6">
        <div className="flex justify-between items-center">
          <button onClick={changeAlarmTime} className="flex flex-col text-left group">
            <span className="text-white text-3xl font-light group-hover:text-zinc-400 transition-colors">{alarm.time}</span>
            <span className="text-zinc-700 text-[8px] uppercase tracking-widest font-bold">Tap to adjust</span>
          </button>
          <button 
            onClick={toggleAlarm}
            className={`px-6 py-2 border rounded-full text-[9px] uppercase tracking-widest font-bold transition-all ${alarm.active ? 'bg-white text-black border-white' : 'border-zinc-800 text-zinc-600'}`}
          >
            {alarm.active ? 'Active' : 'Muted'}
          </button>
        </div>
        <p className="text-zinc-700 text-[9px] uppercase tracking-widest leading-relaxed">Only one alarm is permitted to encourage consistency.</p>
      </div>
    </div>
  );

  const renderCalendar = () => (
    <div className="flex flex-col h-full pt-4">
      <h3 className="text-zinc-600 text-[9px] uppercase tracking-[0.3em] font-bold mb-8">Calendar & Reminders</h3>
      <div className="mb-10">
        <span className="text-zinc-400 text-[10px] uppercase tracking-widest font-bold mb-2 block">Today</span>
        <span className="text-white text-2xl font-light">
          {time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto custom-scroll space-y-6">
        {reminders.length === 0 ? (
          <p className="text-zinc-700 text-sm font-light italic">No pending intentions.</p>
        ) : (
          reminders.map((r, i) => (
            <div key={i} className="flex justify-between items-start group border-b border-zinc-900/50 pb-4">
              <span className="text-zinc-300 text-sm font-light leading-relaxed flex-1 pr-4">{r}</span>
              <button onClick={() => removeReminder(i)} className="text-zinc-800 group-hover:text-zinc-500 transition-colors pt-1">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      <div className="mt-6 flex items-end gap-3 border-t border-zinc-900/50 py-6">
        <textarea 
          className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder:text-zinc-800 text-sm font-light py-2 resize-none custom-scroll h-10"
          placeholder="New reminder..."
          value={newReminder}
          onChange={(e) => setNewReminder(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addReminder(); } }}
        />
        <button 
          onClick={addReminder}
          className="text-white border border-zinc-800 p-2 rounded-full hover:bg-zinc-900"
          disabled={!newReminder.trim()}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
      </div>
    </div>
  );

  const renderBattery = () => (
    <div className="flex flex-col h-full pt-4">
      <h3 className="text-zinc-600 text-[9px] uppercase tracking-[0.3em] font-bold mb-12">Battery Status</h3>
      <div 
        className="flex flex-col items-center py-16 space-y-6 cursor-pointer group"
        onClick={() => setIsCharging(!isCharging)}
      >
        <span className="text-8xl font-thin text-white tracking-tighter group-hover:text-zinc-400 transition-colors">
          {batteryLevel}%
        </span>
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${isCharging ? 'bg-green-900 animate-pulse' : 'bg-zinc-800'}`}></div>
          <span className="text-zinc-500 text-[10px] uppercase tracking-widest font-bold">
            {isCharging ? 'Consuming Charge' : 'Passive Drain'}
          </span>
        </div>
      </div>
      
      <div className="mt-12 text-zinc-800 text-[9px] uppercase tracking-[0.4em] font-bold text-center">
        Hardware Integrity: Optimal
      </div>
    </div>
  );

  const renderDND = () => (
    <div className="flex flex-col h-full pt-4">
      <h3 className="text-zinc-600 text-[9px] uppercase tracking-[0.3em] font-bold mb-12">Do Not Disturb</h3>
      <div className="flex-1 flex flex-col justify-center items-center text-center space-y-12">
        <div className={`w-24 h-24 rounded-full border border-zinc-900 flex items-center justify-center transition-all duration-1000 ${isDND ? 'border-zinc-500 shadow-[0_0_20px_rgba(255,255,255,0.05)]' : 'opacity-30'}`}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className={isDND ? 'text-white' : 'text-zinc-600'}>
            <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"></path>
            <path d="M15 9l-6 6"></path>
            <path d="M9 9l6 6"></path>
          </svg>
        </div>
        
        <div className="space-y-4">
          <button 
            onClick={() => setIsDND(!isDND)}
            className={`px-12 py-4 border rounded-full text-[10px] uppercase tracking-[0.5em] font-bold transition-all ${isDND ? 'bg-white text-black border-white' : 'border-zinc-800 text-zinc-600 hover:border-zinc-600'}`}
          >
            {isDND ? 'DND Active' : 'Enable Silence'}
          </button>
          <p className="text-zinc-700 text-[9px] uppercase tracking-widest leading-relaxed max-w-[200px]">
            Emergency calls bypass this restriction. All other streams are halted.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col px-10">
      <div className="flex-1 overflow-y-auto custom-scroll">
        {section === 'main' && renderMain()}
        {section === 'clock' && renderClock()}
        {section === 'calendar' && renderCalendar()}
        {section === 'battery' && renderBattery()}
        {section === 'dnd' && renderDND()}
      </div>

      <footer className="mt-4 flex flex-col items-center py-6 border-t border-zinc-900/40">
        {timeLeft <= 60 && (
           <p className="text-zinc-500 text-[8px] uppercase tracking-[0.3em] font-bold mb-4 animate-pulse">
             1 minute remaining
           </p>
        )}
        <div className="flex justify-between w-full items-center">
          <button 
            onClick={section === 'main' ? onBack : () => setSection('main')} 
            className="text-zinc-600 text-[10px] font-bold uppercase tracking-[0.4em] hover:text-white"
          >
            {section === 'main' ? 'Exit System' : 'Back'}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-1 h-1 bg-zinc-800 rounded-full"></div>
            <span className="text-zinc-900 text-[9px] uppercase tracking-[0.5em] font-black">Architecture</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UtilitiesView;
