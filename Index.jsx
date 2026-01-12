import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Play, Pause, Square, Settings, Volume2, VolumeX, Info, CheckCircle, 
  RotateCcw, Languages, Clock, Moon, Sun, History, Download, Upload, FileText, Trash2, XCircle, AlertTriangle
} from 'lucide-react';

/**
 * AUDIO ENGINE
 * Uses Web Audio API for generative, lag-free sound cues.
 */
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.gain.value = 0.3; // Master volume
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(type, duration = 3) {
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.masterGain);

    const now = this.ctx.currentTime;
    
    // Ensure duration is positive to avoid errors
    const d = Math.max(0.1, duration);

    switch (type) {
      case 'inhale':
        // Rising gentle tone
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(330, now + d);
        
        gain.gain.setValueAtTime(0, now);
        // Fade in
        gain.gain.linearRampToValueAtTime(0.5, now + Math.min(0.5, d * 0.2));
        // Fade out slowly till end
        gain.gain.linearRampToValueAtTime(0, now + d);
        
        osc.start(now);
        osc.stop(now + d);
        break;

      case 'exhale':
        // Falling deeper tone
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(146, now + d);
        
        gain.gain.setValueAtTime(0, now);
        // Fade in
        gain.gain.linearRampToValueAtTime(0.5, now + Math.min(0.5, d * 0.2));
        // Fade out slowly till end
        gain.gain.linearRampToValueAtTime(0, now + d);
        
        osc.start(now);
        osc.stop(now + d);
        break;

      case 'hold':
        // Steady ethereal tone with sustain
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        
        gain.gain.setValueAtTime(0, now);
        // Fade in
        gain.gain.linearRampToValueAtTime(0.1, now + Math.min(0.5, d * 0.2));
        // Sustain
        gain.gain.setValueAtTime(0.1, now + d - Math.min(0.5, d * 0.2));
        // Fade out
        gain.gain.linearRampToValueAtTime(0, now + d);
        
        osc.start(now);
        osc.stop(now + d);
        break;

      case 'bell':
        // Sharp attack, long decay (Tibetan bowl style simulation)
        // Fixed duration for bells usually, independent of breath time
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        
        // Harmonics
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(523.25 * 1.5, now);
        osc2.connect(gain2);
        gain2.connect(this.masterGain);

        gain.gain.setValueAtTime(0, now);
        gain.gain.exponentialRampToValueAtTime(1, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 3);

        gain2.gain.setValueAtTime(0, now);
        gain2.gain.exponentialRampToValueAtTime(0.3, now + 0.05);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 2);

        osc.start(now);
        osc.stop(now + 3);
        osc2.start(now);
        osc2.stop(now + 3);
        break;
        
       case 'sessionComplete':
        // Deep resonating bell
        osc.type = 'sine';
        osc.frequency.setValueAtTime(130.81, now); // C3
        gain.gain.setValueAtTime(0, now);
        gain.gain.exponentialRampToValueAtTime(1, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 8);
        osc.start(now);
        osc.stop(now + 8);
        break;
    }
  }
}

const audioEngine = new AudioEngine();

const TRANSLATIONS = {
  en: {
    title: "NADI SHODHAN",
    subtitle: "Balance Your Energy",
    configDesc: "Configure your practice session",
    inhaleLabel: "Inhale (sec)",
    exhaleLabel: "Exhale (sec)",
    retentionLabel: "Retention (Kumbhak)",
    roundsLabel: "Total Rounds",
    prepTimeLabel: "Preparation Time",
    beginBtn: "BEGIN PRACTICE",
    prepTitle: "Preparation",
    prep1: "Sit with spine straight, shoulders relaxed.",
    prep2: "Left hand in Chin Mudra (index & thumb touching).",
    prep3: "Right hand in Vishnu Mudra (index & middle fingers folded).",
    ready: "Get ready...",
    round: "Round",
    of: "of",
    sessionComplete: "Session Complete",
    observe: "Sit silently and observe.",
    restart: "Restart",
    footer: "Use headphones for binaural experience. Do not force the breath.",
    phaseInhaleLeft: "Inhale Left",
    phaseHold: "Hold Breath",
    phaseExhaleRight: "Exhale Right",
    phaseInhaleRight: "Inhale Right",
    phaseExhaleLeft: "Exhale Left",
    relax: "Relax",
    totalDuration: "Total Duration",
    historyTitle: "Practice History",
    noHistory: "No sessions recorded yet.",
    exportCSV: "Export CSV",
    backupJSON: "Backup JSON",
    restoreJSON: "Restore JSON",
    clearHistory: "Clear All",
    totalSessions: "Total Sessions",
    totalRoundsStat: "Total Rounds",
    totalMinutes: "Total Minutes",
    date: "Date",
    rounds: "Rounds",
    duration: "Duration",
    deleteConfirm: "Delete this session?",
    clearConfirm: "Delete ALL history?",
    confirm: "Confirm",
    cancel: "Cancel"
  },
  hi: {
    title: "नाड़ी शोधन",
    subtitle: "ऊर्जा संतुलन",
    configDesc: "अपने अभ्यास को कॉन्फ़िगर करें",
    inhaleLabel: "पूरक (सांस लेना - सेकंड)",
    exhaleLabel: "रेचक (सांस छोड़ना - सेकंड)",
    retentionLabel: "कुम्भक (सांस रोकना)",
    roundsLabel: "कुल राउंड",
    prepTimeLabel: "तैयारी का समय",
    beginBtn: "अभ्यास शुरू करें",
    prepTitle: "तैयारी",
    prep1: "रीढ़ सीधी रखें, कंधे ढीले छोड़ें।",
    prep2: "बायां हाथ ज्ञान मुद्रा में (तर्जनी और अंगूठा स्पर्श)।",
    prep3: "दायां हाथ विष्णु मुद्रा में (तर्जनी और मध्यमा मुड़ी हुई)।",
    ready: "तैयार हो जाएं...",
    round: "राउंड",
    of: "/",
    sessionComplete: "सत्र समाप्त",
    observe: "शांत बैठें और सांसों को महसूस करें।",
    restart: "पुनः आरंभ करें",
    footer: "हेडफ़ोन का उपयोग करें। सांस पर जोर न दें।",
    phaseInhaleLeft: "बाएं से सांस लें",
    phaseHold: "सांस रोकें (कुम्भक)",
    phaseExhaleRight: "दाएं से सांस छोड़ें",
    phaseInhaleRight: "दाएं से सांस लें",
    phaseExhaleLeft: "बाएं से सांस छोड़ें",
    relax: "विश्राम",
    totalDuration: "कुल अवधि",
    historyTitle: "अभ्यास इतिहास",
    noHistory: "अभी तक कोई सत्र रिकॉर्ड नहीं किया गया है।",
    exportCSV: "CSV निर्यात करें",
    backupJSON: "JSON बैकअप",
    restoreJSON: "JSON पुनर्स्थापना",
    clearHistory: "सब मिटाएं",
    totalSessions: "कुल सत्र",
    totalRoundsStat: "कुल राउंड",
    totalMinutes: "कुल मिनट",
    date: "तारीख",
    rounds: "राउंड",
    duration: "अवधि",
    deleteConfirm: "क्या आप इस सत्र को हटाना चाहते हैं?",
    clearConfirm: "क्या आप सारा इतिहास हटाना चाहते हैं?",
    confirm: "पुष्टि करें",
    cancel: "रद्द करें"
  }
};

/**
 * MAIN COMPONENT
 */
export default function NadiShodhanApp() {
  const [lang, setLang] = useState('en'); // 'en' or 'hi'
  const t = TRANSLATIONS[lang];

  // --- Configuration State ---
  const [config, setConfig] = useState({
    inhale: 4,
    exhale: 4,
    kumbhakMode: true,
    kumbhak: 4,
    rounds: 5,
    startDelay: 5,
    sound: true,
    speed: 'normal' // visual speed scalar
  });

  // --- Session State ---
  const [sessionState, setSessionState] = useState('idle'); // idle, prep, active, complete
  const [isPaused, setIsPaused] = useState(false);
  
  // Phase logic: 0:InhaleL, 1:Hold, 2:ExhaleR, 3:InhaleR, 4:Hold, 5:ExhaleL
  const [breathPhase, setBreathPhase] = useState(0); 
  const [currentRound, setCurrentRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalPhaseTime, setTotalPhaseTime] = useState(0);

  // --- History & View State ---
  const [view, setView] = useState('app'); // 'app' or 'history'
  const [history, setHistory] = useState([]);
  const fileInputRef = useRef(null);
  const timerRef = useRef(null);

  // --- Modal State ---
  const [modal, setModal] = useState({ show: false, type: null, id: null });

  // --- Persistence Effects ---
  useEffect(() => {
    const savedHistory = localStorage.getItem('nadi_shodhan_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('nadi_shodhan_history', JSON.stringify(history));
  }, [history]);

  // --- Logic Helpers ---

  const calculateTotalTime = () => {
    // One round = (Inhale + Hold? + Exhale) * 2
    const singleSideTime = config.inhale + config.exhale + (config.kumbhakMode ? config.kumbhak : 0);
    const roundDuration = singleSideTime * 2;
    // Total = Start Delay + (Rounds * Round Duration) + Observation (30s)
    return config.startDelay + (config.rounds * roundDuration) + 30;
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const getPhaseDetails = (phase) => {
    switch(phase) {
      case 0: return { label: t.phaseInhaleLeft, activeNostril: 'left', action: 'inhale' };
      case 1: return { label: t.phaseHold, activeNostril: 'both', action: 'hold' };
      case 2: return { label: t.phaseExhaleRight, activeNostril: 'right', action: 'exhale' };
      case 3: return { label: t.phaseInhaleRight, activeNostril: 'right', action: 'inhale' };
      case 4: return { label: t.phaseHold, activeNostril: 'both', action: 'hold' };
      case 5: return { label: t.phaseExhaleLeft, activeNostril: 'left', action: 'exhale' };
      default: return { label: t.relax, activeNostril: null, action: 'idle' };
    }
  };

  // --- Data Management Functions ---

  const saveSessionToHistory = () => {
    const newSession = {
      id: Date.now(),
      date: new Date().toISOString(),
      rounds: config.rounds,
      inhale: config.inhale,
      exhale: config.exhale,
      kumbhak: config.kumbhakMode ? config.kumbhak : 0,
      totalDuration: calculateTotalTime() - config.startDelay - 30 // Approx actual practice time
    };
    setHistory(prev => [newSession, ...prev]);
  };

  const exportCSV = () => {
    const headers = "Date,Rounds,Inhale(s),Hold(s),Exhale(s),TotalDuration(s)\n";
    const rows = history.map(s => 
      `${new Date(s.date).toLocaleString().replace(/,/g, '')},${s.rounds},${s.inhale},${s.kumbhak},${s.exhale},${s.totalDuration}`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nadi-shodhan-history-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  const backupJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `nadi-shodhan-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
  };

  const triggerRestore = () => {
    fileInputRef.current.click();
  };

  const handleRestore = (e) => {
    const fileReader = new FileReader();
    fileReader.readAsText(e.target.files[0], "UTF-8");
    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (Array.isArray(parsed)) {
          setHistory(parsed);
          // Simple success visual feedback without alert
          const btn = document.getElementById('restore-btn');
          if(btn) btn.innerHTML = '✓ Loaded';
          setTimeout(() => { if(btn) btn.innerHTML = t.restoreJSON }, 2000);
        }
      } catch (err) {
        console.error("Error reading file.");
      }
    };
  };

  // --- Custom Modal Logic ---

  const initiateDelete = (id) => {
    setModal({ show: true, type: 'delete', id: id });
  };

  const initiateClearAll = () => {
    setModal({ show: true, type: 'clear', id: null });
  };

  const confirmModalAction = () => {
    if (modal.type === 'delete' && modal.id) {
      setHistory(prev => prev.filter(s => s.id !== modal.id));
    } else if (modal.type === 'clear') {
      setHistory([]);
    }
    setModal({ show: false, type: null, id: null });
  };

  const cancelModalAction = () => {
    setModal({ show: false, type: null, id: null });
  };

  // --- Core Loop ---

  const playSound = useCallback((type, duration) => {
    if (config.sound) audioEngine.playTone(type, duration);
  }, [config.sound]);

  const startSession = () => {
    audioEngine.init();
    playSound('bell'); 
    setSessionState('prep');
    setTimeLeft(config.startDelay);
    setTotalPhaseTime(config.startDelay);
    setBreathPhase(0);
    setCurrentRound(1);
    setIsPaused(false);
    setView('app'); // Ensure we are in app view
  };

  const stopSession = () => {
    setSessionState('idle');
    setIsPaused(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const nextPhase = () => {
    let nextP = breathPhase + 1;
    let nextR = currentRound;
    let complete = false;

    if (!config.kumbhakMode) {
      if (nextP === 1) nextP = 2;
      if (nextP === 4) nextP = 5;
    }

    if (nextP > 5) {
      nextP = 0;
      nextR += 1;
      playSound('bell'); 
      if (nextR > config.rounds) {
        complete = true;
      }
    }

    if (complete) {
      saveSessionToHistory(); // Save data
      setSessionState('complete');
      playSound('sessionComplete');
      setTimeLeft(30); 
      setTotalPhaseTime(30);
    } else {
      setBreathPhase(nextP);
      setCurrentRound(nextR);
      
      let time = 0;
      if (nextP === 0 || nextP === 3) time = config.inhale;
      else if (nextP === 1 || nextP === 4) time = config.kumbhak;
      else if (nextP === 2 || nextP === 5) time = config.exhale;
      
      setTimeLeft(time);
      setTotalPhaseTime(time);

      const details = getPhaseDetails(nextP);
      playSound(details.action, time);
    }
  };

  useEffect(() => {
    if (sessionState === 'idle') return;
    if (isPaused) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          if (sessionState === 'prep') {
            setSessionState('active');
            const initTime = config.inhale;
            setTimeLeft(initTime);
            setTotalPhaseTime(initTime);
            playSound('inhale', initTime);
            return initTime;
          } 
          else if (sessionState === 'complete') {
             setSessionState('idle');
             return 0;
          }
          else {
            nextPhase();
            return prev;
          }
        }
        return prev - 0.1;
      });
    }, 100);

    return () => clearInterval(timerRef.current);
  }, [sessionState, isPaused, breathPhase, currentRound, config, t]);

  // --- Render Helpers ---

  const currentPhaseDetails = getPhaseDetails(breathPhase);
  const isLeftActive = sessionState === 'active' && (currentPhaseDetails.activeNostril === 'left' || currentPhaseDetails.activeNostril === 'both');
  const isRightActive = sessionState === 'active' && (currentPhaseDetails.activeNostril === 'right' || currentPhaseDetails.activeNostril === 'both');
  const isHold = currentPhaseDetails.action === 'hold';

  // --- History Stats ---
  const totalSessions = history.length;
  const totalRounds = history.reduce((acc, curr) => acc + (curr.rounds || 0), 0);
  const totalMinutes = Math.floor(history.reduce((acc, curr) => acc + (curr.totalDuration || 0), 0) / 60);

  return (
    <div className="min-h-screen relative bg-slate-950 text-slate-100 font-sans selection:bg-teal-500/30 overflow-hidden flex flex-col transition-colors duration-1000">
      
      {/* --- Atmospheric Background System --- */}
      <div className={`absolute inset-0 transition-opacity duration-1000 bg-gradient-to-b from-slate-900 to-slate-950`} />
      
      {/* MOON Layer */}
      <div className={`absolute top-0 left-0 w-full h-full pointer-events-none transition-opacity duration-1000 ${isLeftActive ? 'opacity-100' : 'opacity-0'}`}>
         <div className="absolute top-[-10%] left-[-10%] w-[50vh] h-[50vh] rounded-full bg-teal-500/20 blur-[100px]" />
         <div className="absolute top-10 left-10 text-teal-200/50 animate-pulse-slow">
            <Moon size={64} fill="currentColor" strokeWidth={0} className="blur-sm" />
         </div>
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(45,212,191,0.1),transparent_50%)]" />
      </div>

      {/* SUN Layer */}
      <div className={`absolute top-0 right-0 w-full h-full pointer-events-none transition-opacity duration-1000 ${isRightActive ? 'opacity-100' : 'opacity-0'}`}>
         <div className="absolute top-[-10%] right-[-10%] w-[50vh] h-[50vh] rounded-full bg-orange-500/20 blur-[100px]" />
         <div className="absolute top-10 right-10 text-orange-200/50 animate-pulse-slow">
            <Sun size={64} fill="currentColor" strokeWidth={0} className="blur-sm" />
         </div>
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_30%,rgba(249,115,22,0.1),transparent_50%)]" />
      </div>

      {/* HOLD Layer */}
       <div className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${isHold ? 'opacity-100' : 'opacity-0'}`}>
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vh] h-[60vh] rounded-full bg-indigo-500/10 blur-[80px]" />
      </div>

      {/* --- Main UI --- */}
      
      {/* Header */}
      <header className="p-4 flex justify-between items-center z-20 relative">
        <h1 className="text-xl font-light tracking-widest text-slate-300 uppercase mix-blend-screen cursor-pointer" onClick={() => setView('app')}>
          {t.title}
        </h1>
        <div className="flex items-center gap-2 md:gap-4">
          <button 
            onClick={() => setLang(l => l === 'en' ? 'hi' : 'en')}
            className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 transition-colors text-xs font-mono"
          >
            <Languages size={14} /> {lang === 'en' ? 'EN' : 'HI'}
          </button>
          
          <button onClick={() => setView(v => v === 'app' ? 'history' : 'app')} className={`p-2 rounded-full transition-colors backdrop-blur-md ${view === 'history' ? 'bg-teal-500/20 text-teal-400' : 'hover:bg-white/10 text-slate-400'}`}>
             <History size={20} />
          </button>

          <button onClick={() => setConfig(c => ({...c, sound: !c.sound}))} className="p-2 hover:bg-white/10 rounded-full transition-colors backdrop-blur-md text-slate-400">
            {config.sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 w-full overflow-y-auto">
        
        {/* HISTORY VIEW */}
        {view === 'history' && (
           <div className="w-full max-w-2xl p-6 animate-fade-in space-y-6 bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/5 shadow-2xl m-4 h-[80vh] flex flex-col">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <h2 className="text-2xl font-light text-slate-100">{t.historyTitle}</h2>
                <div className="flex gap-4 text-sm text-slate-400">
                  <div className="text-center">
                    <div className="text-teal-400 font-bold text-lg">{totalSessions}</div>
                    <div className="text-xs uppercase tracking-wider">{t.totalSessions}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-purple-400 font-bold text-lg">{totalRounds}</div>
                    <div className="text-xs uppercase tracking-wider">{t.totalRoundsStat}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-orange-400 font-bold text-lg">{totalMinutes}</div>
                    <div className="text-xs uppercase tracking-wider">{t.totalMinutes}</div>
                  </div>
                </div>
              </div>

              {/* List */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {history.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-500 italic">{t.noHistory}</div>
                ) : (
                  history.map((s) => (
                    <div key={s.id} className="bg-white/5 p-3 rounded-lg flex justify-between items-center text-sm border border-white/5 hover:bg-white/10 transition-colors group">
                      <div className="flex-1">
                        <div className="text-slate-200 font-mono">{new Date(s.date).toLocaleDateString()} <span className="text-slate-500 text-xs">{new Date(s.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span></div>
                        <div className="text-xs text-slate-500 mt-1">In: {s.inhale}s | Hold: {s.kumbhak}s | Out: {s.exhale}s</div>
                      </div>
                      <div className="text-right mr-4">
                        <div className="text-teal-400 font-bold">{s.rounds} {t.rounds}</div>
                        <div className="text-slate-500 text-xs">~{Math.ceil(s.totalDuration/60)} min</div>
                      </div>
                      <button 
                        onClick={() => initiateDelete(s.id)}
                        className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-full transition-all"
                        title="Delete this session"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3 justify-between">
                 <div className="flex gap-2">
                   <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-teal-500/20 text-teal-400 rounded-lg hover:bg-teal-500/30 transition-colors text-sm border border-teal-500/30">
                     <Download size={16} /> {t.exportCSV}
                   </button>
                   <button onClick={backupJSON} className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors text-sm border border-blue-500/30">
                     <FileText size={16} /> {t.backupJSON}
                   </button>
                 </div>
                 
                 <div className="flex gap-2">
                   <input type="file" ref={fileInputRef} onChange={handleRestore} className="hidden" accept=".json" />
                   <button id="restore-btn" onClick={triggerRestore} className="flex items-center gap-2 px-4 py-2 bg-slate-700/50 text-slate-300 rounded-lg hover:bg-slate-600 transition-colors text-sm border border-white/10">
                     <Upload size={16} /> {t.restoreJSON}
                   </button>
                   {history.length > 0 && (
                    <button 
                      onClick={initiateClearAll} 
                      className="flex items-center gap-2 px-4 py-2 bg-rose-500/10 text-rose-400 rounded-lg hover:bg-rose-500/20 transition-colors text-sm border border-rose-500/20"
                      title="Delete All History"
                    >
                      <Trash2 size={16} /> {t.clearHistory}
                    </button>
                   )}
                 </div>
              </div>
           </div>
        )}

        {/* APP CONFIG VIEW */}
        {view === 'app' && sessionState === 'idle' && (
          <div className="w-full max-w-md p-6 animate-fade-in space-y-8 bg-slate-900/40 backdrop-blur-md rounded-3xl border border-white/5 shadow-2xl mb-8">
            <div className="text-center space-y-2 mb-8">
              <h2 className="text-3xl font-light text-slate-100">{t.subtitle}</h2>
              <p className="text-slate-400 text-sm">{t.configDesc}</p>
            </div>

            {/* Timing Grid */}
            <div className="grid grid-cols-2 gap-4">
               {/* Inhale Control */}
               <div className="bg-white/5 p-4 rounded-xl border border-white/5 flex flex-col justify-between hover:border-teal-500/30 transition-colors">
                  <label className="text-xs uppercase tracking-wider text-teal-200/70 block mb-2">{t.inhaleLabel}</label>
                  <div className="flex items-center justify-between w-full">
                    <button 
                      onClick={() => setConfig(c => ({...c, inhale: Math.max(2, c.inhale - 1)}))}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-teal-500/20 text-teal-400 font-bold transition-colors"
                    >-</button>
                    <span className="font-mono text-xl text-teal-400">{config.inhale}s</span>
                    <button 
                      onClick={() => setConfig(c => ({...c, inhale: Math.min(30, c.inhale + 1)}))}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-teal-500/20 text-teal-400 font-bold transition-colors"
                    >+</button>
                  </div>
               </div>
               
               {/* Exhale Control */}
               <div className="bg-white/5 p-4 rounded-xl border border-white/5 flex flex-col justify-between hover:border-orange-500/30 transition-colors">
                  <label className="text-xs uppercase tracking-wider text-orange-200/70 block mb-2">{t.exhaleLabel}</label>
                  <div className="flex items-center justify-between w-full">
                    <button 
                      onClick={() => setConfig(c => ({...c, exhale: Math.max(2, c.exhale - 1)}))}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-orange-500/20 text-orange-400 font-bold transition-colors"
                    >-</button>
                    <span className="font-mono text-xl text-orange-400">{config.exhale}s</span>
                    <button 
                      onClick={() => setConfig(c => ({...c, exhale: Math.min(30, c.exhale + 1)}))}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-orange-500/20 text-orange-400 font-bold transition-colors"
                    >+</button>
                  </div>
               </div>
            </div>

            {/* Kumbhak Toggle */}
            <div className={`p-4 rounded-xl border transition-all duration-300 ${config.kumbhakMode ? 'bg-white/5 border-purple-500/50' : 'bg-white/5 border-white/5'}`}>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium flex items-center gap-2 text-slate-200">
                   {t.retentionLabel}
                </label>
                <button 
                  onClick={() => setConfig({...config, kumbhakMode: !config.kumbhakMode})}
                  className={`w-12 h-6 rounded-full transition-colors relative ${config.kumbhakMode ? 'bg-purple-500' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${config.kumbhakMode ? 'left-7' : 'left-1'}`} />
                </button>
              </div>
              
              {config.kumbhakMode && (
                 <div className="mt-4 animate-slide-down flex items-center justify-between bg-black/20 p-2 rounded-lg">
                    <button 
                      onClick={() => setConfig(c => ({...c, kumbhak: Math.max(2, c.kumbhak - 1)}))}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-purple-500/20 text-purple-400 font-bold transition-colors"
                    >-</button>
                    <div className="font-mono text-xl text-purple-400">{config.kumbhak}s</div>
                    <button 
                      onClick={() => setConfig(c => ({...c, kumbhak: Math.min(30, c.kumbhak + 1)}))}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-purple-500/20 text-purple-400 font-bold transition-colors"
                    >+</button>
                 </div>
              )}
            </div>

            {/* Preparation Time */}
            <div className="bg-white/5 p-4 rounded-xl border border-white/5 flex items-center justify-between">
               <label className="text-xs uppercase tracking-wider text-slate-400">{t.prepTimeLabel}</label>
               <div className="flex items-center gap-4">
                  <button onClick={() => setConfig(c => ({...c, startDelay: Math.max(3, c.startDelay - 1)}))} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white">-</button>
                  <span className="font-mono text-xl w-6 text-center">{config.startDelay}s</span>
                  <button onClick={() => setConfig(c => ({...c, startDelay: Math.min(30, c.startDelay + 1)}))} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white">+</button>
               </div>
            </div>

            {/* Rounds */}
            <div className="bg-white/5 p-4 rounded-xl border border-white/5 flex items-center justify-between">
               <label className="text-xs uppercase tracking-wider text-slate-400">{t.roundsLabel}</label>
               <div className="flex items-center gap-4">
                  <button onClick={() => setConfig(c => ({...c, rounds: Math.max(1, c.rounds - 1)}))} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white">-</button>
                  <span className="font-mono text-xl w-6 text-center">{config.rounds}</span>
                  <button onClick={() => setConfig(c => ({...c, rounds: c.rounds + 1}))} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white">+</button>
               </div>
            </div>

            {/* Total Duration Display */}
            <div className="flex items-center justify-center gap-2 text-slate-400 text-sm font-mono mt-4">
              <Clock size={16} className="text-teal-400" />
              <span>{t.totalDuration}:</span>
              <span className="text-teal-400 font-bold">{formatTime(calculateTotalTime())}</span>
            </div>

            <button 
              onClick={startSession}
              className="w-full mt-4 py-4 bg-gradient-to-r from-teal-500 to-blue-600 rounded-xl font-bold text-lg tracking-wide hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-teal-900/50 flex items-center justify-center gap-2 text-white"
            >
              <Play size={20} fill="currentColor" /> {t.beginBtn}
            </button>
          </div>
        )}

        {/* PREP PHASE */}
        {view === 'app' && sessionState === 'prep' && (
          <div className="text-center animate-fade-in p-8 max-w-lg relative z-20">
            <h3 className="text-teal-400 uppercase tracking-widest mb-6 font-bold">{t.prepTitle}</h3>
            <ul className="text-left space-y-6 text-slate-300 mb-12 bg-black/20 p-8 rounded-2xl backdrop-blur-sm border border-white/5">
              <li className="flex gap-4 items-center">
                <CheckCircle className="text-teal-500 shrink-0" /> 
                <span>{t.prep1}</span>
              </li>
              <li className="flex gap-4 items-center">
                <CheckCircle className="text-teal-500 shrink-0" /> 
                <span>{t.prep2}</span>
              </li>
              <li className="flex gap-4 items-center">
                <CheckCircle className="text-teal-500 shrink-0" /> 
                <span>{t.prep3}</span>
              </li>
            </ul>
            
            <div className="text-6xl font-thin font-mono text-white mb-4">
               {Math.ceil(timeLeft)}
            </div>
            <p className="text-slate-500">{t.ready}</p>
          </div>
        )}

        {/* ACTIVE / BREATHING PHASE */}
        {view === 'app' && (sessionState === 'active' || sessionState === 'complete') && (
          <div className="w-full flex flex-col items-center justify-center animate-fade-in relative z-20">
            
            {/* Visualizer Container */}
            <div className="relative w-80 h-80 md:w-96 md:h-96 flex items-center justify-center">
              
              {/* Progress Ring */}
              <svg className="absolute w-full h-full transform -rotate-90 drop-shadow-lg">
                <circle cx="50%" cy="50%" r="48%" stroke="rgba(255,255,255,0.05)" strokeWidth="4" fill="transparent" />
                <circle 
                  cx="50%" cy="50%" r="48%" 
                  stroke={sessionState === 'complete' ? '#10b981' : (currentPhaseDetails.action === 'inhale' ? '#2dd4bf' : currentPhaseDetails.action === 'exhale' ? '#f97316' : '#a855f7')}
                  strokeWidth="4" 
                  fill="transparent"
                  strokeDasharray="301.59" // approx for r=48%
                  strokeDashoffset={301.59 * (1 - (timeLeft / totalPhaseTime))}
                  className="transition-all duration-100 ease-linear"
                  strokeLinecap="round"
                />
              </svg>

              {/* Central Nose / Nadi Visualization */}
              <div className="relative w-48 h-64 flex justify-center items-end opacity-90">
                {/* Left Channel (Ida) */}
                <div className={`
                    absolute left-10 bottom-0 w-12 h-48 bg-teal-500/40 rounded-full blur-xl transition-all duration-1000
                    ${(currentPhaseDetails.activeNostril === 'left' || currentPhaseDetails.activeNostril === 'both') ? 'opacity-100 scale-y-100' : 'opacity-20 scale-y-50'}
                `}></div>
                 {/* Right Channel (Pingala) */}
                <div className={`
                    absolute right-10 bottom-0 w-12 h-48 bg-orange-500/40 rounded-full blur-xl transition-all duration-1000
                    ${(currentPhaseDetails.activeNostril === 'right' || currentPhaseDetails.activeNostril === 'both') ? 'opacity-100 scale-y-100' : 'opacity-20 scale-y-50'}
                `}></div>

                {/* SVG Anatomy */}
                <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
                   {/* Abstract Nose Bridge */}
                   <path d="M100 20 L100 140" stroke="rgba(255,255,255,0.15)" strokeWidth="2" />
                   
                   {/* Left Nostril Indicator */}
                   <circle cx="70" cy="150" r="15" 
                      fill={currentPhaseDetails.activeNostril === 'left' || currentPhaseDetails.activeNostril === 'both' ? '#2dd4bf' : '#334155'} 
                      className="transition-colors duration-500"
                    />
                    {/* Right Nostril Indicator */}
                   <circle cx="130" cy="150" r="15" 
                      fill={currentPhaseDetails.activeNostril === 'right' || currentPhaseDetails.activeNostril === 'both' ? '#f97316' : '#334155'} 
                      className="transition-colors duration-500"
                   />
                   
                   {/* Airflow Particles (Simple circles moving up/down) */}
                   {sessionState === 'active' && currentPhaseDetails.action !== 'hold' && (
                     <circle cx={currentPhaseDetails.activeNostril === 'left' ? 70 : 130} cy="150" r="4" fill="white">
                        <animate 
                          attributeName="cy" 
                          from={currentPhaseDetails.action === 'inhale' ? 160 : 60} 
                          to={currentPhaseDetails.action === 'inhale' ? 60 : 160} 
                          dur={config.speed === 'slow' ? '2s' : '1s'} 
                          repeatCount="indefinite" 
                        />
                        <animate 
                          attributeName="opacity" 
                          values="0;1;0" 
                          dur={config.speed === 'slow' ? '2s' : '1s'} 
                          repeatCount="indefinite" 
                        />
                     </circle>
                   )}
                   
                   {/* Third Eye / Center glow for Hold */}
                   <circle cx="100" cy="50" r={currentPhaseDetails.action === 'hold' ? 12 : 0} fill="#e0e7ff" className="blur-md transition-all duration-1000" />
                </svg>
              </div>

              {/* Text Overlay (Instruction) */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                 {sessionState === 'complete' ? (
                   <div className="text-center bg-slate-900/80 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-2xl">
                      <h2 className="text-2xl text-teal-400 font-light mb-2">{t.sessionComplete}</h2>
                      <p className="text-sm text-slate-300">{t.observe}</p>
                      <div className="text-3xl font-mono mt-4 text-white">{Math.ceil(timeLeft)}s</div>
                   </div>
                 ) : (
                   <div className="mt-40 text-center">
                      <div className="text-2xl font-light tracking-widest uppercase mb-1 drop-shadow-md text-slate-100">
                        {currentPhaseDetails.label}
                      </div>
                      <div className="text-4xl font-mono font-bold drop-shadow-lg opacity-80 text-white">
                        {Math.ceil(timeLeft)}
                      </div>
                   </div>
                 )}
              </div>
            </div>

            {/* Round Counter */}
            <div className="mt-16 flex flex-col items-center gap-2">
               {sessionState !== 'complete' && (
                 <div className="text-slate-400 uppercase tracking-widest text-xs bg-black/20 px-3 py-1 rounded-full backdrop-blur-md">
                   {t.round} {currentRound} {t.of} {config.rounds}
                 </div>
               )}
               {/* Controls */}
               {sessionState !== 'complete' && (
                 <div className="flex gap-6 mt-4">
                    <button onClick={() => setIsPaused(!isPaused)} className="p-4 rounded-full bg-white/10 text-slate-200 hover:bg-white/20 transition-colors backdrop-blur-md border border-white/5">
                       {isPaused ? <Play size={24} fill="currentColor" /> : <Pause size={24} fill="currentColor" />}
                    </button>
                    <button onClick={stopSession} className="p-4 rounded-full bg-white/10 text-rose-400 hover:bg-rose-500/20 transition-colors backdrop-blur-md border border-white/5">
                       <Square size={24} fill="currentColor" />
                    </button>
                 </div>
               )}
               {sessionState === 'complete' && (
                 <button onClick={stopSession} className="mt-8 px-8 py-3 rounded-full bg-teal-500/20 text-teal-400 border border-teal-500/50 hover:bg-teal-500/30 flex items-center gap-2 backdrop-blur-md">
                    <RotateCcw size={18} /> {t.restart}
                 </button>
               )}
            </div>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="p-4 text-center text-xs text-slate-500 relative z-20">
         {t.footer}
      </footer>

      {/* --- CONFIRMATION MODAL --- */}
      {modal.show && (
         <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
            <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl shadow-2xl max-w-sm w-full animate-slide-up">
               <div className="flex flex-col items-center text-center gap-4">
                  <div className="p-3 bg-rose-500/10 rounded-full text-rose-400">
                     <AlertTriangle size={32} />
                  </div>
                  <h3 className="text-lg font-medium text-white">
                     {modal.type === 'delete' ? t.deleteConfirm : t.clearConfirm}
                  </h3>
                  <div className="flex gap-3 w-full mt-2">
                     <button 
                       onClick={cancelModalAction}
                       className="flex-1 py-3 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                     >
                       {t.cancel}
                     </button>
                     <button 
                       onClick={confirmModalAction}
                       className="flex-1 py-3 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30 transition-colors font-medium"
                     >
                       {t.confirm}
                     </button>
                  </div>
               </div>
            </div>
         </div>
      )}

    </div>
  );
}
