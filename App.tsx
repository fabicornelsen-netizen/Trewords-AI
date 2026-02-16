
import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  MessageSquare, 
  CheckSquare, 
  Camera, 
  Plus,
  Trash2,
  Clock,
  Sparkles,
  Send,
  Loader2,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { AppTab, Note, Task, ChatMessage, User } from './types';
import { startAcademicChat, summarizeContent, analyzeImage } from './services/geminiService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.CHAT);
  const [notes, setNotes] = useState<Note[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  const chatSessionRef = useRef<any>(null);

  useEffect(() => {
    // Theme anwenden
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const savedUser = localStorage.getItem('trewors_user');
    if (savedUser) setUser(JSON.parse(savedUser));

    const savedNotes = localStorage.getItem('trewors_notes');
    const savedTasks = localStorage.getItem('trewors_tasks');
    if (savedNotes) setNotes(JSON.parse(savedNotes));
    if (savedTasks) setTasks(JSON.parse(savedTasks));

    chatSessionRef.current = startAcademicChat(
      "Du bist Trewors AI, ein persönlicher akademischer Partner. Dein Ziel ist es, Schülern und Studenten zu helfen, komplexe Konzepte zu verstehen, Hausaufgaben Schritt für Schritt zu lösen und Gedanken zu strukturieren. Antworte immer auf Deutsch. Sei ermutigend, präzise und verwende LaTeX für mathematische Formeln. Priorisiere tiefes Verständnis gegenüber bloßen Antworten."
    );
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('trewors_notes', JSON.stringify(notes));
      localStorage.setItem('trewors_tasks', JSON.stringify(tasks));
    }
  }, [notes, tasks, user]);

  const handleGoogleLogin = () => {
    setIsLoggingIn(true);
    // Simulation eines Google Logins
    setTimeout(() => {
      const mockUser: User = {
        name: "Lernender Nutzer",
        email: "nutzer@beispiel.de",
        photo: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
      };
      setUser(mockUser);
      localStorage.setItem('trewors_user', JSON.stringify(mockUser));
      setIsLoggingIn(false);
    }, 1500);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('trewors_user');
  };

  const handleSendMessage = async (e?: React.FormEvent, image?: string) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() && !image) return;

    const userMsg: ChatMessage = {
      role: 'user',
      text: inputValue,
      timestamp: Date.now(),
      image
    };

    setChatMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      if (image) {
        const response = await analyzeImage(inputValue || "Analysiere dieses akademische Material.", image);
        setChatMessages(prev => [...prev, {
          role: 'model',
          text: response,
          timestamp: Date.now()
        }]);
      } else {
        const result = await chatSessionRef.current.sendMessage({ message: inputValue });
        setChatMessages(prev => [...prev, {
          role: 'model',
          text: result.text || "Ich habe gerade Schwierigkeiten, das zu verarbeiten.",
          timestamp: Date.now()
        }]);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setChatMessages(prev => [...prev, {
        role: 'model',
        text: "Ein Fehler ist aufgetreten. Bitte überprüfe deine Verbindung.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!user) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-6 ${darkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-violet-500/10 blur-[120px] rounded-full" />
        </div>
        
        <div className={`relative max-w-md w-full p-10 rounded-3xl shadow-2xl border transition-all ${darkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white border-slate-200'}`}>
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="p-4 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Trewors AI</h1>
              <p className={`mt-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Dein intelligenter Partner für Schule und Studium.
              </p>
            </div>
            
            <button
              onClick={handleGoogleLogin}
              disabled={isLoggingIn}
              className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold transition-all shadow-sm ${
                isLoggingIn 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                : 'bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 active:scale-[0.98]'
              }`}
            >
              {isLoggingIn ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              )}
              {isLoggingIn ? 'Anmeldung...' : 'Mit Google anmelden'}
            </button>
            
            <p className="text-xs text-slate-400">
              Durch die Anmeldung stimmst du unseren Nutzungsbedingungen zu.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-300 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Sidebar */}
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-20'} ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'} border-r transition-all duration-300 flex flex-col`}
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen ? (
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-indigo-500" />
              Trewors AI
            </h1>
          ) : (
            <Sparkles className="w-8 h-8 text-indigo-500 mx-auto" />
          )}
        </div>

        <nav className="flex-1 px-3 space-y-1">
          <NavItem 
            icon={<MessageSquare className="w-5 h-5" />} 
            label="Lern-Buddy" 
            isActive={activeTab === AppTab.CHAT} 
            isOpen={isSidebarOpen}
            onClick={() => setActiveTab(AppTab.CHAT)}
            darkMode={darkMode}
          />
          <NavItem 
            icon={<BookOpen className="w-5 h-5" />} 
            label="Meine Notizen" 
            isActive={activeTab === AppTab.NOTES} 
            isOpen={isSidebarOpen}
            onClick={() => setActiveTab(AppTab.NOTES)}
            darkMode={darkMode}
          />
          <NavItem 
            icon={<CheckSquare className="w-5 h-5" />} 
            label="Planer" 
            isActive={activeTab === AppTab.TASKS} 
            isOpen={isSidebarOpen}
            onClick={() => setActiveTab(AppTab.TASKS)}
            darkMode={darkMode}
          />
          <NavItem 
            icon={<Camera className="w-5 h-5" />} 
            label="Scannen" 
            isActive={activeTab === AppTab.SCAN} 
            isOpen={isSidebarOpen}
            onClick={() => setActiveTab(AppTab.SCAN)}
            darkMode={darkMode}
          />
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-white/5 space-y-2">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${darkMode ? 'hover:bg-white/5 text-slate-400' : 'hover:bg-slate-50 text-slate-600'}`}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            {isSidebarOpen && <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          
          <div className="flex items-center gap-3 p-3 rounded-xl">
             <img src={user.photo} className="w-8 h-8 rounded-full border border-indigo-500/20" alt="Profile" />
             {isSidebarOpen && (
               <div className="flex-1 min-w-0">
                 <p className="text-xs font-bold truncate">{user.name}</p>
                 <button onClick={handleLogout} className="text-[10px] text-rose-500 hover:underline flex items-center gap-1">
                   <LogOut className="w-3 h-3" /> Abmelden
                 </button>
               </div>
             )}
          </div>

          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-slate-500"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        {activeTab === AppTab.CHAT && (
          <ChatView 
            messages={chatMessages} 
            onSend={handleSendMessage} 
            isTyping={isTyping} 
            inputValue={inputValue}
            setInputValue={setInputValue}
            darkMode={darkMode}
          />
        )}
        {activeTab === AppTab.NOTES && (
          <NotesView 
            notes={notes} 
            onAdd={() => {
              const newNote: Note = {
                id: Date.now().toString(),
                title: 'Unbenannte Notiz',
                content: '',
                lastModified: Date.now(),
                tags: []
              };
              setNotes([newNote, ...notes]);
            }} 
            onUpdate={(id, updates) => setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates, lastModified: Date.now() } : n))}
            onDelete={(id) => setNotes(prev => prev.filter(n => n.id !== id))}
            darkMode={darkMode}
          />
        )}
        {activeTab === AppTab.TASKS && (
          <TasksView 
            tasks={tasks} 
            onAdd={() => {
              const newTask: Task = {
                id: Date.now().toString(),
                title: 'Neue Aufgabe',
                deadline: new Date().toISOString().split('T')[0],
                completed: false,
                priority: 'medium'
              };
              setTasks([newTask, ...tasks]);
            }} 
            onUpdate={(id, updates) => setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))}
            onDelete={(id) => setTasks(prev => prev.filter(t => t.id !== id))}
            darkMode={darkMode}
          />
        )}
        {activeTab === AppTab.SCAN && (
          <ScanView 
            onAnalyze={(img, prompt) => handleSendMessage(undefined, img)} 
            darkMode={darkMode}
          />
        )}
      </main>
    </div>
  );
};

const NavItem: React.FC<{ 
  icon: React.ReactNode; 
  label: string; 
  isActive: boolean; 
  isOpen: boolean;
  onClick: () => void;
  darkMode: boolean;
}> = ({ icon, label, isActive, isOpen, onClick, darkMode }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
      isActive 
      ? (darkMode ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-lg' : 'bg-indigo-50 text-indigo-700 shadow-sm') 
      : (darkMode ? 'text-slate-500 hover:bg-white/5' : 'text-slate-600 hover:bg-slate-50')
    }`}
  >
    <span className={`${isActive ? 'text-indigo-500' : 'text-slate-500'}`}>{icon}</span>
    {isOpen && <span className="font-medium whitespace-nowrap">{label}</span>}
  </button>
);

const ChatView: React.FC<{
  messages: ChatMessage[];
  onSend: (e: React.FormEvent) => void;
  isTyping: boolean;
  inputValue: string;
  setInputValue: (v: string) => void;
  darkMode: boolean;
}> = ({ messages, onSend, isTyping, inputValue, setInputValue, darkMode }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, isTyping]);

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className={`p-6 border-b shadow-sm flex items-center justify-between ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
        <div>
          <h2 className="text-xl font-bold">Lern-Buddy</h2>
          <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Trewors AI Tutor – bereit dir zu helfen</p>
        </div>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center max-w-md mx-auto space-y-4">
            <div className="p-4 bg-indigo-500/10 rounded-full">
              <MessageSquare className="w-10 h-10 text-indigo-500" />
            </div>
            <h3 className="text-lg font-semibold">Willkommen bei Trewors AI</h3>
            <p className={`${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Stell mir Fragen zu deinen Hausaufgaben oder lass dir komplexe Themen erklären.
            </p>
          </div>
        )}
        
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : (darkMode ? 'bg-slate-800 text-slate-100 border border-white/5 rounded-tl-none' : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none')
            }`}>
              {msg.image && <img src={msg.image} className="max-w-xs rounded-lg mb-3 border border-slate-200/20" />}
              <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className={`${darkMode ? 'bg-slate-800 border-white/5' : 'bg-white border-slate-100'} border rounded-2xl p-4 shadow-sm`}>
              <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
            </div>
          </div>
        )}
      </div>

      <div className={`p-6 border-t ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
        <form onSubmit={onSend} className="flex gap-4 max-w-4xl mx-auto">
          <input 
            type="text" 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Frag Trewors AI..."
            className={`flex-1 px-5 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
              darkMode ? 'bg-slate-800 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          />
          <button 
            type="submit"
            disabled={!inputValue.trim() || isTyping}
            className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-500/20"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

const NotesView: React.FC<{
  notes: Note[];
  onAdd: () => void;
  onUpdate: (id: string, updates: Partial<Note>) => void;
  onDelete: (id: string) => void;
  darkMode: boolean;
}> = ({ notes, onAdd, onUpdate, onDelete, darkMode }) => {
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id || null);
  const selected = notes.find(n => n.id === selectedId);

  return (
    <div className="flex-1 flex h-full">
      <div className={`w-72 border-r flex flex-col ${darkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
        <div className="p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold">Notizen</h2>
          <button onClick={onAdd} className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 space-y-2">
          {notes.map(note => (
            <button
              key={note.id}
              onClick={() => setSelectedId(note.id)}
              className={`w-full text-left p-3 rounded-xl transition-all ${
                selectedId === note.id 
                ? (darkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-800 shadow-sm') 
                : (darkMode ? 'hover:bg-white/5 text-slate-400' : 'hover:bg-slate-50 text-slate-600')
              }`}
            >
              <h3 className="font-semibold text-sm truncate">{note.title || 'Unbenannt'}</h3>
              <p className="text-[10px] opacity-50 mt-1">{new Date(note.lastModified).toLocaleDateString()}</p>
            </button>
          ))}
        </div>
      </div>

      <div className={`flex-1 flex flex-col ${darkMode ? 'bg-slate-950 text-slate-200' : 'bg-white text-slate-900'}`}>
        {selected ? (
          <>
            <div className={`p-6 border-b flex items-center justify-between ${darkMode ? 'border-white/5' : 'border-slate-100'}`}>
              <input 
                type="text" 
                value={selected.title}
                onChange={(e) => onUpdate(selected.id, { title: e.target.value })}
                className="text-2xl font-bold bg-transparent border-none focus:outline-none flex-1"
                placeholder="Titel..."
              />
              <div className="flex gap-2">
                <button 
                  onClick={async () => {
                    const summary = await summarizeContent(selected.content);
                    onUpdate(selected.id, { content: `${selected.content}\n\n--- KI ZUSAMMENFASSUNG ---\n${summary}` });
                  }}
                  className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-all ${darkMode ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-indigo-700'}`}
                >
                  <Sparkles className="w-4 h-4" /> Zusammenfassen
                </button>
                <button onClick={() => onDelete(selected.id)} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <textarea
              value={selected.content}
              onChange={(e) => onUpdate(selected.id, { content: e.target.value })}
              className="flex-1 p-8 bg-transparent leading-relaxed focus:outline-none resize-none font-serif text-lg"
              placeholder="Schreibe hier..."
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center opacity-20">
            <BookOpen className="w-16 h-16 mb-4" />
            <p>Wähle eine Notiz</p>
          </div>
        )}
      </div>
    </div>
  );
};

const TasksView: React.FC<{
  tasks: Task[];
  onAdd: () => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onDelete: (id: string) => void;
  darkMode: boolean;
}> = ({ tasks, onAdd, onUpdate, onDelete, darkMode }) => (
  <div className="flex-1 p-10 max-w-4xl mx-auto w-full overflow-y-auto">
    <div className="flex items-center justify-between mb-8">
      <div>
        <h2 className="text-3xl font-bold">Aufgaben-Planer</h2>
        <p className={`${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Verwalte deine Fristen</p>
      </div>
      <button onClick={onAdd} className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 shadow-lg shadow-indigo-500/20">
        <Plus className="w-5 h-5" /> Aufgabe hinzufügen
      </button>
    </div>

    <div className="space-y-4">
      {tasks.length === 0 && <p className="text-center py-20 opacity-30">Keine Aufgaben geplant.</p>}
      {tasks.map(task => (
        <div key={task.id} className={`p-5 rounded-2xl shadow-sm border flex items-center gap-4 group transition-all ${darkMode ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-100'}`}>
          <button 
            onClick={() => onUpdate(task.id, { completed: !task.completed })}
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
              task.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300'
            }`}
          >
            {task.completed && <CheckSquare className="w-4 h-4" />}
          </button>
          <div className="flex-1 min-w-0">
            <input 
              type="text" 
              value={task.title}
              onChange={(e) => onUpdate(task.id, { title: e.target.value })}
              className={`w-full font-semibold bg-transparent border-none focus:outline-none ${task.completed ? 'line-through opacity-40' : ''}`}
            />
            <div className="flex items-center gap-4 mt-1 text-xs opacity-50">
              <Clock className="w-3 h-3" />
              <input type="date" value={task.deadline} onChange={(e) => onUpdate(task.id, { deadline: e.target.value })} className="bg-transparent border-none focus:outline-none" />
            </div>
          </div>
          <button onClick={() => onDelete(task.id)} className="p-2 text-rose-500 opacity-0 group-hover:opacity-100"><Trash2 className="w-5 h-5" /></button>
        </div>
      ))}
    </div>
  </div>
);

const ScanView: React.FC<{ onAnalyze: (img: string, prompt: string) => void, darkMode: boolean }> = ({ onAnalyze, darkMode }) => {
  const [captured, setCaptured] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('Löse dieses Problem Schritt für Schritt.');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(s => {
      stream = s;
      if (videoRef.current) videoRef.current.srcObject = s;
    }).catch(e => console.error(e));
    return () => stream?.getTracks().forEach(t => t.stop());
  }, []);

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      ctx?.drawImage(videoRef.current, 0, 0);
      setCaptured(canvasRef.current.toDataURL('image/jpeg'));
    }
  };

  return (
    <div className={`flex-1 flex flex-col items-center justify-center p-10 ${darkMode ? 'bg-slate-950' : 'bg-slate-900'}`}>
      {!captured ? (
        <div className="relative w-full max-w-2xl aspect-[4/3] bg-black rounded-3xl overflow-hidden shadow-2xl border-4 border-white/5">
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2">
            <button onClick={capture} className="w-16 h-16 bg-white rounded-full border-4 border-slate-300 flex items-center justify-center"><div className="w-12 h-12 bg-indigo-600 rounded-full" /></button>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      ) : (
        <div className="w-full max-w-2xl space-y-6">
          <img src={captured} className="w-full rounded-3xl shadow-2xl border-4 border-white/10" />
          <div className={`p-6 rounded-3xl shadow-xl space-y-4 ${darkMode ? 'bg-slate-900 border border-white/5' : 'bg-white'}`}>
             <h3 className="text-xl font-bold">Arbeit analysieren</h3>
             <select value={prompt} onChange={(e) => setPrompt(e.target.value)} className={`w-full p-3 rounded-xl focus:outline-none ${darkMode ? 'bg-slate-800 border-white/5 text-white' : 'bg-slate-50 border-slate-200'}`}>
                <option>Löse dieses Problem Schritt für Schritt.</option>
                <option>Fasse diese Seite zusammen.</option>
                <option>Habe ich einen Fehler gemacht?</option>
             </select>
             <button onClick={() => onAnalyze(captured, prompt)} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
               <Sparkles className="w-5 h-5" /> Analysieren
             </button>
             <button onClick={() => setCaptured(null)} className="w-full text-sm text-slate-500 hover:underline">Anderes Foto machen</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
