
import React, { useState, useEffect, useRef } from 'react';
import { ViewState } from '../types';

interface AppViewProps {
  id: ViewState;
  isLocked: boolean;
  onBack: () => void;
  onStartTimer?: () => void;
  timeLeft?: number;
}

interface Note {
  id: string;
  content: string;
  date: number;
}

interface Contact {
  name: string;
  number: string;
}

interface Message {
  id: string;
  sender: 'me' | string;
  text: string;
  timestamp: number;
}

interface Thread {
  contactName: string;
  messages: Message[];
}

const NOTES_STORAGE_KEY = 'monophone_notes_v1';
const MESSAGES_STORAGE_KEY = 'monophone_messages_v1';

const CONTACTS: Contact[] = [
  { name: 'Mom', number: '+1 555-0101' },
  { name: 'Sarah Miller', number: '+1 555-0102' },
  { name: 'Project Lead', number: '+1 555-0103' },
  { name: 'Dr. Aris', number: '+1 555-0104' },
  { name: 'Janice', number: '+1 555-0105' },
  { name: 'Office', number: '+1 555-0106' },
];

const INITIAL_THREADS: Record<string, Thread> = {
  'Sarah Miller': {
    contactName: 'Sarah Miller',
    messages: [
      { id: '1', sender: 'Sarah Miller', text: 'Are we still meeting at 5?', timestamp: Date.now() - 3600000 },
      { id: '2', sender: 'me', text: 'Yes, looking forward to it.', timestamp: Date.now() - 3500000 },
    ]
  },
  'Project Lead': {
    contactName: 'Project Lead',
    messages: [
      { id: '3', sender: 'Project Lead', text: 'The prototype is looking great, we need to finalize the specs.', timestamp: Date.now() - 18000000 },
    ]
  }
};

const SIMULATED_REPLIES = [
  "Understood.",
  "I will reflect on this.",
  "Let's discuss when we meet.",
  "Acknowledged.",
  "I'm focusing right now. Talk later.",
  "Ok.",
  "Noted.",
];

const AppView: React.FC<AppViewProps> = ({ id, isLocked, onBack, onStartTimer, timeLeft }) => {
  const [activeSubApp, setActiveSubApp] = useState<string | null>(null);
  
  // Notes State
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem(NOTES_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [currentNoteText, setCurrentNoteText] = useState('');

  // Messages State
  const [threads, setThreads] = useState<Record<string, Thread>>(() => {
    const saved = localStorage.getItem(MESSAGES_STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_THREADS;
  });
  const [activeContact, setActiveContact] = useState<string | null>(null);
  const [newMessageText, setNewMessageText] = useState('');
  const messageEndRef = useRef<HTMLDivElement>(null);

  // Call App State
  const [callTab, setCallTab] = useState<'recent' | 'contacts' | 'keypad'>('recent');
  const [dialledNumber, setDialledNumber] = useState('');
  const [activeCall, setActiveCall] = useState<{ name: string; number: string } | null>(null);

  useEffect(() => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(threads));
  }, [threads]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeContact, threads]);

  const handleSubAppOpen = (appName: string) => {
    setActiveSubApp(appName);
    if (onStartTimer) onStartTimer();
  };

  // Notes Logic
  const createNewNote = () => {
    setEditingNoteId('new');
    setCurrentNoteText('');
  };
  const openNote = (note: Note) => {
    setEditingNoteId(note.id);
    setCurrentNoteText(note.content);
  };
  const saveNote = () => {
    if (!currentNoteText.trim()) {
      setEditingNoteId(null);
      return;
    }
    if (editingNoteId === 'new') {
      const newNote: Note = { id: Date.now().toString(), content: currentNoteText, date: Date.now() };
      setNotes([newNote, ...notes]);
    } else {
      setNotes(notes.map(n => n.id === editingNoteId ? { ...n, content: currentNoteText, date: Date.now() } : n));
    }
    setEditingNoteId(null);
  };
  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
    setEditingNoteId(null);
  };

  // Messages Logic
  const sendMessage = () => {
    if (!newMessageText.trim() || !activeContact) return;
    
    const contactName = activeContact;
    const msg: Message = {
      id: Date.now().toString(),
      sender: 'me',
      text: newMessageText,
      timestamp: Date.now()
    };
    
    setThreads(prev => ({
      ...prev,
      [contactName]: {
        contactName: contactName,
        messages: [...(prev[contactName]?.messages || []), msg]
      }
    }));
    setNewMessageText('');

    setTimeout(() => {
      const reply: Message = {
        id: (Date.now() + 1).toString(),
        sender: contactName,
        text: SIMULATED_REPLIES[Math.floor(Math.random() * SIMULATED_REPLIES.length)],
        timestamp: Date.now()
      };
      setThreads(prev => ({
        ...prev,
        [contactName]: {
          contactName: contactName,
          messages: [...(prev[contactName]?.messages || []), reply]
        }
      }));
    }, 3000 + Math.random() * 3000);
  };

  // Calls Logic
  const initiateCall = (name: string, number: string) => {
    setActiveCall({ name, number });
  };
  const handleKeypadPress = (digit: string) => {
    setDialledNumber(prev => (prev.length < 15 ? prev + digit : prev));
  };
  const deleteDigit = () => {
    setDialledNumber(prev => prev.slice(0, -1));
  };

  const getContent = () => {
    if (activeCall) {
      return (
        <div className="h-full flex flex-col items-center justify-center p-10 text-center animate-snap">
          <div className="w-20 h-20 border border-zinc-900 rounded-full mb-12 flex items-center justify-center opacity-30">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-light text-white mb-2">{activeCall.name || activeCall.number}</h2>
          <p className="text-zinc-600 text-[10px] uppercase tracking-[0.4em] mb-16">Calling...</p>
          <button 
            onClick={() => setActiveCall(null)}
            className="w-16 h-16 border border-zinc-800 rounded-full flex items-center justify-center hover:bg-zinc-900 transition-colors"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      );
    }

    switch(id) {
      case 'calls': 
        return (
          <div className="flex flex-col h-full pt-8">
            <div className="flex gap-6 mb-8 border-b border-zinc-900/50 pb-2 overflow-x-auto no-scrollbar">
              {['recent', 'contacts', 'keypad'].map(tab => (
                <button 
                  key={tab}
                  onClick={() => setCallTab(tab as any)}
                  className={`text-[9px] uppercase tracking-[0.3em] font-bold transition-colors whitespace-nowrap ${callTab === tab ? 'text-white' : 'text-zinc-700'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto custom-scroll">
              {callTab === 'recent' && (
                <div className="space-y-4">
                  {[
                    { name: 'Sarah Miller', time: '2h ago', type: 'Incoming' },
                    { name: 'Project Lead', time: '5h ago', type: 'Missed' },
                    { name: 'Mom', time: 'Yesterday', type: 'Outgoing' },
                    { name: 'Dr. Aris', time: 'Monday', type: 'Incoming' },
                  ].map(item => (
                    <button 
                      key={item.name} 
                      onClick={() => initiateCall(item.name, 'Simulated')}
                      className="w-full text-left group border-b border-zinc-900/50 pb-4 flex justify-between items-center"
                    >
                      <div className="flex flex-col">
                        <span className="text-lg font-light text-white group-hover:text-zinc-400 transition-colors">{item.name}</span>
                        <span className={`text-[8px] uppercase tracking-widest ${item.type === 'Missed' ? 'text-zinc-600' : 'text-zinc-700'}`}>{item.type}</span>
                      </div>
                      <span className="text-zinc-600 text-[9px] font-medium">{item.time}</span>
                    </button>
                  ))}
                </div>
              )}
              {callTab === 'contacts' && (
                <div className="space-y-4">
                  {CONTACTS.map(contact => (
                    <button 
                      key={contact.name} 
                      onClick={() => initiateCall(contact.name, contact.number)}
                      className="w-full text-left group border-b border-zinc-900/50 pb-4 flex flex-col"
                    >
                      <span className="text-lg font-light text-white group-hover:text-zinc-400 transition-colors">{contact.name}</span>
                      <span className="text-[8px] uppercase tracking-widest text-zinc-700">{contact.number}</span>
                    </button>
                  ))}
                </div>
              )}
              {callTab === 'keypad' && (
                <div className="h-full flex flex-col pb-4">
                  <div className="h-16 flex items-center justify-center mb-8 relative">
                    <span className="text-3xl font-light text-white tracking-widest truncate max-w-full">{dialledNumber || ' '}</span>
                    {dialledNumber && (
                      <button onClick={deleteDigit} className="absolute right-0 text-zinc-700 hover:text-white">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"></path>
                          <line x1="18" y1="9" x2="12" y2="15"></line>
                          <line x1="12" y1="9" x2="18" y2="15"></line>
                        </svg>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-6 mb-12">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(digit => (
                      <button key={digit} onClick={() => handleKeypadPress(digit)} className="h-16 w-16 mx-auto flex flex-col items-center justify-center rounded-full border border-zinc-900/50 hover:bg-zinc-900 transition-colors">
                        <span className="text-xl text-white font-light">{digit}</span>
                      </button>
                    ))}
                  </div>
                  {dialledNumber && (
                    <button onClick={() => initiateCall('', dialledNumber)} className="w-full h-16 border border-zinc-800 rounded-2xl flex items-center justify-center gap-3 hover:bg-white hover:text-black transition-all">
                      <span className="text-[10px] uppercase tracking-[0.5em] font-bold">Initiate Call</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      case 'messages':
        if (activeContact) {
          const conversation = threads[activeContact] || { contactName: activeContact, messages: [] };
          return (
            <div className="flex flex-col h-full pt-8">
              <div className="flex items-center gap-4 mb-6 pb-4 border-b border-zinc-900/50">
                <button onClick={() => setActiveContact(null)} className="text-zinc-600 hover:text-white">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                  </svg>
                </button>
                <div className="flex flex-col">
                  <span className="text-lg font-light text-white">{activeContact}</span>
                  <span className="text-[8px] uppercase tracking-widest text-zinc-700 font-bold">Encrypted Stream</span>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto custom-scroll space-y-6 pb-4">
                {conversation.messages.map(msg => (
                  <div key={msg.id} className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[85%] p-4 rounded-2xl border ${msg.sender === 'me' ? 'bg-zinc-950 border-zinc-800' : 'bg-transparent border-zinc-900'}`}>
                      <p className="text-sm font-light leading-relaxed text-zinc-300">{msg.text}</p>
                    </div>
                    <span className="text-[7px] uppercase tracking-widest text-zinc-700 mt-2 font-bold">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
                <div ref={messageEndRef} />
              </div>
              <div className="py-6 flex items-end gap-3 border-t border-zinc-900/50">
                <textarea 
                  className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder:text-zinc-800 text-sm font-light py-2 resize-none custom-scroll h-10"
                  placeholder="Draft thought..."
                  value={newMessageText}
                  onChange={(e) => setNewMessageText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                />
                <button 
                  onClick={sendMessage}
                  className="text-white hover:text-zinc-400 p-2"
                  disabled={!newMessageText.trim()}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                </button>
              </div>
            </div>
          );
        }
        return (
          <div className="flex flex-col pt-8 h-full">
            <h3 className="text-zinc-600 text-[9px] font-bold uppercase tracking-[0.3em] mb-8">Ongoing Silence</h3>
            <div className="flex-1 space-y-2 overflow-y-auto custom-scroll">
              {Object.values(threads).length === 0 ? (
                <p className="text-zinc-700 text-sm font-light italic mt-10">No messages. The noise has ceased.</p>
              ) : (
                Object.values(threads).sort((a, b) => {
                  const lastA = a.messages[a.messages.length - 1]?.timestamp || 0;
                  const lastB = b.messages[b.messages.length - 1]?.timestamp || 0;
                  return lastB - lastA;
                }).map(thread => (
                  <button 
                    key={thread.contactName} 
                    onClick={() => setActiveContact(thread.contactName)}
                    className="w-full text-left group border-b border-zinc-900/50 pb-6 mb-4 flex justify-between items-start"
                  >
                    <div className="flex flex-col gap-1 overflow-hidden pr-4">
                      <span className="text-lg font-light text-white group-hover:text-zinc-400 transition-colors">{thread.contactName}</span>
                      <span className="text-sm font-extralight text-zinc-600 truncate">{thread.messages[thread.messages.length - 1]?.text}</span>
                    </div>
                    <span className="text-zinc-800 text-[8px] font-bold uppercase tracking-widest pt-1 whitespace-nowrap">
                      {new Date(thread.messages[thread.messages.length - 1]?.timestamp || 0).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        );
      case 'notes':
        if (editingNoteId) {
          return (
            <div className="pt-8 h-full flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-zinc-600 text-[9px] font-bold uppercase tracking-[0.3em]">
                  {editingNoteId === 'new' ? 'New Entry' : 'Editing Entry'}
                </h3>
                <div className="flex gap-4">
                  {editingNoteId !== 'new' && (
                    <button onClick={() => deleteNote(editingNoteId)} className="text-zinc-800 hover:text-white text-[9px] uppercase tracking-widest">Delete</button>
                  )}
                  <button onClick={saveNote} className="text-white text-[9px] uppercase tracking-widest font-bold">Save</button>
                </div>
              </div>
              <textarea 
                className="flex-1 w-full bg-transparent border-none text-zinc-200 focus:ring-0 resize-none font-light text-lg leading-relaxed placeholder:text-zinc-800 custom-scroll"
                placeholder="Recording silence..."
                value={currentNoteText}
                onChange={(e) => setCurrentNoteText(e.target.value)}
                autoFocus
              />
            </div>
          );
        }
        return (
          <div className="pt-8 h-full flex flex-col">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-zinc-600 text-[9px] font-bold uppercase tracking-[0.3em]">Vaulted Thought</h3>
              <button 
                onClick={createNewNote}
                className="text-white text-[9px] uppercase tracking-[0.3em] font-bold border border-zinc-900 px-3 py-1 rounded-full hover:bg-zinc-900 transition-colors"
              >
                + New
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto custom-scroll">
              {notes.length === 0 ? (
                <p className="text-zinc-700 text-sm font-light italic mt-10">No records found. The mind is clear.</p>
              ) : (
                notes.map(note => (
                  <button 
                    key={note.id} 
                    onClick={() => openNote(note)}
                    className="w-full text-left group border-b border-zinc-900/50 pb-4"
                  >
                    <span className="block text-white text-lg font-light group-hover:text-zinc-400 transition-colors truncate">
                      {note.content.split('\n')[0] || 'Untitled'}
                    </span>
                    <span className="text-[8px] uppercase tracking-widest text-zinc-700 font-bold">
                      {new Date(note.date).toLocaleDateString()}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        );
      case 'social':
        if (activeSubApp) {
          return (
            <div className="flex flex-col pt-8 h-full">
              <div className="flex items-center gap-3 mb-8">
                <button onClick={() => setActiveSubApp(null)} className="text-zinc-600 hover:text-white transition-colors">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                  </svg>
                </button>
                <h3 className="text-white text-lg font-light tracking-widest lowercase">{activeSubApp}</h3>
              </div>
              <div className="flex-1 border-t border-zinc-900 pt-8 space-y-8">
                <div className="w-full h-40 bg-zinc-950 rounded flex items-center justify-center border border-zinc-900">
                  <span className="text-zinc-800 text-[10px] uppercase tracking-[0.3em]">Feed item...</span>
                </div>
                <p className="text-zinc-500 text-sm font-light leading-relaxed italic">
                  Algorithms thrive on attention. This view is intentionally limited to prevent infinite scrolling.
                </p>
              </div>
            </div>
          );
        }
        return (
          <div className="flex flex-col pt-8 space-y-8">
             <div className="space-y-2 mb-4">
               <h3 className="text-zinc-600 text-[9px] font-bold uppercase tracking-[0.3em]">External Social</h3>
               <p className="text-zinc-700 text-[10px] uppercase tracking-widest">Enter with intention</p>
             </div>
             <div className="flex flex-col space-y-4">
               {[
                 { name: 'Instagram', icon: <rect width="18" height="18" x="3" y="3" rx="5" ry="5"></rect> },
                 { name: 'WhatsApp', icon: <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-7.6-11.7 8.38 8.38 0 0 1 3.8.9L21 3z"></path> },
                 { name: 'Snapchat', icon: <path d="M12 21c4.418 0 8-3.582 8-8s-3.582-8-8-8-8 3.582-8 8 3.582 8 8 8z"></path> }
               ].map(app => (
                 <button 
                  key={app.name}
                  onClick={() => handleSubAppOpen(app.name)}
                  className="flex items-center justify-between w-full p-6 border border-zinc-900 rounded-2xl hover:border-zinc-700 group transition-all"
                 >
                   <div className="flex items-center gap-4">
                     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-600 group-hover:text-zinc-400">
                       {app.icon}
                     </svg>
                     <span className="text-zinc-400 text-lg font-light group-hover:text-white transition-colors">{app.name}</span>
                   </div>
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity">
                     <polyline points="9 18 15 12 9 6"></polyline>
                   </svg>
                 </button>
               ))}
             </div>
             <p className="pt-8 text-zinc-800 text-[9px] uppercase tracking-widest leading-loose">Usage of these portals is restricted by your system limits.</p>
          </div>
        );
      default:
        return null;
    }
  };

  if (isLocked) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-14 text-center space-y-10 animate-snap">
        <div className="space-y-2">
          <h2 className="text-white text-2xl font-extralight tracking-tight">Time Reclaimed.</h2>
          <p className="text-zinc-500 text-[9px] leading-relaxed uppercase tracking-[0.4em] font-bold">The intentional limit has been met.</p>
        </div>
        <div className="w-16 h-[1px] bg-zinc-800"></div>
        <button 
          onClick={onBack}
          className="text-white border border-zinc-700 px-12 py-4 rounded-full text-[10px] uppercase tracking-[0.5em] font-bold hover:bg-white hover:text-black transition-all"
        >
          Exit System
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col px-10">
      <div className="flex-1 overflow-y-auto custom-scroll">
        {getContent()}
      </div>
      <footer className="mt-4 flex flex-col items-center py-6 border-t border-zinc-900/50">
        {timeLeft !== undefined && timeLeft <= 60 && (
           <p className="text-zinc-500 text-[8px] uppercase tracking-[0.3em] font-bold mb-4 animate-pulse">
             1 minute remaining
           </p>
        )}
        <div className="flex justify-between w-full items-center">
          <button onClick={activeContact ? () => setActiveContact(null) : onBack} className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.4em] hover:text-white">
            {activeContact ? 'Close' : 'Back'}
          </button>
          <div className="flex items-center gap-2">
            <div className="w-1 h-1 bg-zinc-700 rounded-full"></div>
            <span className="text-zinc-800 text-[9px] uppercase tracking-[0.5em] font-bold">{id}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AppView;
