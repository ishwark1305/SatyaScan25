
import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from './components/GlassCard';
import { TrustScore } from './components/TrustScore';
import { analyzeContent, fetchUrlContent, translateExplanation } from './services/geminiService';
import { auth } from './services/firebase';
import { supabaseService } from './services/supabase';
import { AnalysisResult, ContentType, User } from './types';

const LANGUAGES = [
  { code: 'hi', name: 'Hindi' },
  { code: 'bn', name: 'Bengali' },
  { code: 'te', name: 'Telugu' },
  { code: 'mr', name: 'Marathi' },
  { code: 'ta', name: 'Tamil' },
  { code: 'gu', name: 'Gujarati' },
  { code: 'kn', name: 'Kannada' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'ja', name: 'Japanese' },
  { code: 'pa', name: 'Punjabi' }
];

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'login' | 'signup' | 'dashboard'>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLang, setSelectedLang] = useState('hi');
  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isUrl = input.trim().toLowerCase().startsWith('http');

  useEffect(() => {
    if (isUrl && view === 'dashboard' && input.length > 10) {
      const timer = setTimeout(() => {
        if (!isAnalyzing && !result) handleAnalyze();
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [input, view]);

  useEffect(() => {
    if (user && view === 'dashboard') {
      fetchHistory();
    }
  }, [user, view]);

  const fetchHistory = async () => {
    if (!user) return;
    setIsLoadingHistory(true);
    try {
      const data = await supabaseService.getUserHistory(user.uid);
      setHistory(data);
    } catch (err) {
      console.error("Failed to fetch history");
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleAnalyze = async () => {
    if (!input.trim() || isAnalyzing) return;
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      let contentToAnalyze = input;
      if (input.trim().startsWith('http')) {
        contentToAnalyze = await fetchUrlContent(input.trim());
      }
      const res = await analyzeContent(contentToAnalyze, input.trim().startsWith('http'));
      setResult(res);
      setSelectedLang('hi');

      if (user) {
        await supabaseService.saveAnalysis(user.uid, input, res);
        fetchHistory();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLanguageChange = async (langName: string, langCode: string) => {
    if (!result || isTranslating) return;
    if (langCode === 'hi') {
      setSelectedLang('hi');
      setResult({ ...result, translatedExplanation: undefined });
      return;
    }

    setIsTranslating(true);
    setSelectedLang(langCode);
    try {
      const translation = await translateExplanation(result.explanation, langName);
      setResult({ ...result, translatedExplanation: translation });
    } catch (err) {
      setError("Translation failed.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthLoading(true);
    setError(null);
    try {
      const userData = await auth.signInWithEmail(email, password);
      setUser(userData);
      setView('dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthLoading(true);
    setError(null);
    try {
      const userData = await auth.signUpWithEmail(email, password, fullName);
      setUser(userData);
      setView('dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const Nav = () => (
    <nav className="fixed top-0 w-full z-50 px-4 md:px-6 py-4 flex justify-between items-center bg-slate-950/70 backdrop-blur-xl border-b border-white/5">
      <div 
        className="flex items-center gap-2 cursor-pointer" 
        onClick={() => {
          if (!user) {
            setView('landing');
          } else {
            setView('dashboard');
            setResult(null);
            setInput('');
          }
        }}
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">S</div>
        <span className="text-lg md:text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">SatyaScan</span>
      </div>
      <div className="flex gap-2 md:gap-4 items-center">
        {!user ? (
          <div className="flex gap-1 md:gap-3">
            <button onClick={() => { setView('login'); setError(null); setShowPassword(false); }} className="px-3 md:px-5 py-2 rounded-full text-xs md:text-sm font-semibold text-slate-300 hover:text-white transition-colors">Sign In</button>
            <button onClick={() => { setView('signup'); setError(null); setShowPassword(false); }} className="px-4 md:px-5 py-2 rounded-full bg-blue-600 text-xs md:text-sm font-semibold hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/20">Join</button>
          </div>
        ) : (
          <div className="flex items-center gap-3 md:gap-4">
            <span className="text-xs md:text-sm text-slate-400 hidden sm:inline">Hello, {user.displayName}</span>
            <button onClick={() => { setUser(null); setView('landing'); setResult(null); setInput(''); setFullName(''); setEmail(''); setPassword(''); setShowPassword(false); }} className="text-xs md:text-sm text-red-400 hover:text-red-300 transition-colors font-medium px-2">Logout</button>
          </div>
        )}
      </div>
    </nav>
  );

  const DashboardView = () => (
    <div className="pt-24 md:pt-28 pb-20 px-4 md:px-6 max-w-6xl mx-auto flex-grow flex flex-col gap-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="max-w-xl">
          <h2 className="text-2xl md:text-3xl font-black tracking-tight">Satya Terminal</h2>
          <p className="text-slate-400 text-sm md:text-base mt-1">Input a URL or message for instant AI verification</p>
        </div>
        <div className="flex flex-wrap gap-2">
           <span className="px-2 md:px-3 py-1 bg-green-500/10 text-green-400 text-[9px] md:text-[10px] font-bold uppercase tracking-widest rounded-full border border-green-500/20">Secure</span>
           <span className="px-2 md:px-3 py-1 bg-blue-500/10 text-blue-400 text-[9px] md:text-[10px] font-bold uppercase tracking-widest rounded-full border border-blue-500/20">Privacy-First</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <GlassCard className={`p-2 md:p-3 transition-all duration-300 border-2 ${input ? 'border-blue-500/30' : 'border-transparent'}`} hover={false}>
            <div className="flex flex-col md:flex-row gap-2 relative">
              <div className="flex-1 flex items-start gap-3 px-4 md:px-6">
                {isUrl && (
                  <div className="mt-4 text-blue-400 animate-in fade-in zoom-in duration-300">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9-3-9m-9 9h18"/></svg>
                  </div>
                )}
                <textarea 
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    e.target.style.height = 'auto';
                    e.target.style.height = `${e.target.scrollHeight}px`;
                  }}
                  placeholder="Paste URL, WhatsApp message, or news snippet..."
                  className="flex-1 bg-transparent border-none py-3 md:py-4 focus:outline-none text-base md:text-lg placeholder:text-slate-600/80 resize-none min-h-[56px] overflow-hidden transition-all"
                />
              </div>
              <button 
                disabled={isAnalyzing || !input.trim()}
                onClick={() => handleAnalyze()}
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 px-6 md:px-10 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold transition-all flex items-center justify-center gap-2 text-sm md:text-base h-full whitespace-nowrap active:scale-95 shadow-lg shadow-blue-500/10"
              >
                {isAnalyzing ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>Analyzing...</>
                ) : 'Verify Now'}
              </button>
            </div>
          </GlassCard>

          {error && <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm animate-in fade-in slide-in-from-top-2">{error}</div>}

          {result && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
              <GlassCard className="md:col-span-1 flex flex-col items-center justify-center gap-4 py-8" hover={false}>
                <TrustScore score={result.trustScore} />
                <div className={`px-4 py-2 rounded-full font-bold text-xs tracking-widest uppercase border ${
                  result.verdict === 'SAFE' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                  result.verdict === 'WARNING' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                  'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  {result.verdict}
                </div>
              </GlassCard>

              <GlassCard className="md:col-span-2 space-y-6" hover={false}>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-[10px] font-bold">EN</div>
                    <h3 className="font-bold text-slate-200 text-sm">Analysis</h3>
                  </div>
                  <p className="text-slate-400 text-sm leading-relaxed">{result.explanation}</p>
                </div>

                <div className="space-y-4 border-t border-white/5 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {LANGUAGES.slice(0, 4).map((lang) => (
                        <button 
                          key={lang.code}
                          onClick={() => handleLanguageChange(lang.name, lang.code)}
                          className={`px-2 py-1 rounded text-[10px] font-bold transition-all border ${selectedLang === lang.code ? 'bg-blue-600 border-blue-400 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                        >
                          {lang.name}
                        </button>
                      ))}
                    </div>
                    
                    <div className="relative group">
                      <select 
                        className="bg-slate-900/80 border border-white/10 rounded-lg px-2 py-1 text-[10px] font-bold text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500/50 appearance-none pr-6 cursor-pointer"
                        value={selectedLang}
                        onChange={(e) => {
                          const lang = LANGUAGES.find(l => l.code === e.target.value);
                          if (lang) handleLanguageChange(lang.name, lang.code);
                        }}
                      >
                        <option value="" disabled>More Languages</option>
                        {LANGUAGES.slice(4).map(lang => (
                          <option key={lang.code} value={lang.code}>{lang.name}</option>
                        ))}
                      </select>
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
                      </div>
                    </div>
                  </div>
                  {isTranslating ? (
                    <div className="flex items-center gap-2 text-blue-400 py-2">
                      <div className="w-3 h-3 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin"></div>
                      <span className="text-xs italic">Translating...</span>
                    </div>
                  ) : (
                    <p className="text-slate-400 text-sm leading-relaxed">
                      {selectedLang === 'hi' ? result.hindiExplanation : result.translatedExplanation}
                    </p>
                  )}
                </div>
              </GlassCard>
            </div>
          )}

          {!result && !isAnalyzing && (
            <div className="text-center py-20 opacity-30">
              <div className="w-16 h-16 mx-auto mb-4 bg-slate-900 rounded-full flex items-center justify-center text-slate-700">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              </div>
              <p className="text-slate-500 text-sm italic">Analysis results will appear here</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 flex flex-col h-full min-h-[400px]">
          <GlassCard className="flex-1 flex flex-col p-0 overflow-hidden" hover={false}>
            <div className="p-5 border-b border-white/5 flex items-center justify-between">
              <h3 className="font-bold text-lg">Scan History</h3>
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {isLoadingHistory ? (
                <div className="flex flex-col items-center justify-center gap-4 py-20 opacity-50">
                  <div className="w-6 h-6 border-2 border-slate-700 border-t-blue-500 rounded-full animate-spin"></div>
                  <span className="text-xs">Loading records...</span>
                </div>
              ) : history.length > 0 ? (
                <div className="divide-y divide-white/5">
                  {history.map((item) => (
                    <div 
                      key={item.id} 
                      className="p-4 hover:bg-white/5 transition-colors cursor-pointer group"
                      onClick={() => {
                        setInput(item.content);
                        setResult(null);
                      }}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                          item.verdict === 'SAFE' ? 'text-green-400 bg-green-400/10' :
                          item.verdict === 'WARNING' ? 'text-amber-400 bg-amber-400/10' :
                          'text-red-400 bg-red-400/10'
                        }`}>
                          {item.verdict}
                        </span>
                        <span className="text-[10px] text-slate-500 font-bold">
                          {item.trust_score}% Trust
                        </span>
                      </div>
                      <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed group-hover:text-slate-200 transition-colors">
                        {item.content}
                      </p>
                      <div className="mt-2 text-[9px] text-slate-600">
                        {new Date(item.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 opacity-20 px-6 text-center">
                  <svg className="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
                  <p className="text-sm">No scans recorded yet.</p>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );

  const LandingView = () => (
    <div className="pt-24 md:pt-36 pb-20 px-4 md:px-6 max-w-6xl mx-auto text-center relative overflow-hidden">
      <div className="absolute top-0 -left-20 w-48 md:w-72 h-48 md:h-72 bg-blue-600/20 rounded-full mix-blend-screen filter blur-[80px] animate-blob"></div>
      <div className="absolute top-20 -right-20 w-48 md:w-72 h-48 md:h-72 bg-purple-600/20 rounded-full mix-blend-screen filter blur-[80px] animate-blob animation-delay-2000"></div>
      <h1 className="text-4xl md:text-6xl lg:text-7xl font-black mb-4 md:mb-6 tracking-tight leading-tight px-2">The Future of <br className="hidden sm:block"/><span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-500">Truth & Integrity</span></h1>
      <p className="text-slate-400 text-base md:text-lg lg:text-xl max-w-2xl mx-auto mb-8 md:mb-10 leading-relaxed px-4">SatyaScan offers autonomous scam and fake news detection. Verify messages from WhatsApp, websites, and texts instantly with Privacy-by-Design architecture.</p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center px-4">
        <button onClick={() => setView('signup')} className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-95">Create Free Account</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen text-slate-200 flex flex-col">
      <Nav />
      <main className="flex-grow flex flex-col pt-4">
        {view === 'landing' && <LandingView />}
        {(view === 'login' || view === 'signup') && (
          <AuthWrapper>
             <GlassCard className="w-full p-6 md:p-8" hover={false}>
               <div className="text-center mb-6 md:mb-8">
                 <h2 className="text-2xl md:text-3xl font-black mb-2">{view === 'login' ? 'Welcome Back' : 'Join SatyaScan'}</h2>
                 <p className="text-slate-400 text-xs md:text-sm">{view === 'login' ? 'Secure access to your SatyaScan Dashboard' : 'Start verifying digital content instantly'}</p>
               </div>
               
               {error && (
                 <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs text-center animate-in fade-in slide-in-from-top-2">
                   {error}
                 </div>
               )}

               <form onSubmit={view === 'login' ? handleEmailSignIn : handleEmailSignUp} className="space-y-4">
                  {view === 'signup' && (
                    <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-600" />
                  )}
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-600" />
                  <div className="space-y-2">
                    <div className="relative group/pass">
                      <input 
                        type={showPassword ? "text" : "password"} 
                        required 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        placeholder="Password" 
                        className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-600" 
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-slate-300 transition-colors"
                      >
                        {showPassword ? (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/></svg>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                        )}
                      </button>
                    </div>
                    {view === 'signup' && (
                      <div className="px-1 py-2 space-y-1 bg-white/5 rounded-lg">
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider px-1">Security Standards</p>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 px-1">
                          <Requirement met={password.length >= 8} text="8+ chars" />
                          <Requirement met={/[A-Z]/.test(password)} text="Uppercase" />
                          <Requirement met={/[0-9]/.test(password)} text="Number" />
                          <Requirement met={/[!@#$%^&*]/.test(password)} text="Special char" />
                        </div>
                      </div>
                    )}
                  </div>
                  <button type="submit" disabled={isAuthLoading} className={`w-full py-3 rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 text-sm md:text-base ${view === 'login' ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20' : 'bg-purple-600 hover:bg-purple-500 shadow-purple-500/20'}`}>
                    {isAuthLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (view === 'login' ? 'Sign In' : 'Create Account')}
                  </button>
               </form>
               <p className="text-center mt-6 text-xs md:text-sm text-slate-500">
                 {view === 'login' ? "New here? " : "Already have an account? "}
                 <span onClick={() => { setView(view === 'login' ? 'signup' : 'login'); setError(null); setShowPassword(false); }} className="text-blue-400 cursor-pointer hover:underline">{view === 'login' ? 'Create an account' : 'Sign In'}</span>
               </p>
             </GlassCard>
          </AuthWrapper>
        )}
        {view === 'dashboard' && <DashboardView />}
      </main>
      <footer className="py-8 md:py-10 text-center text-slate-600 text-[10px] md:text-xs border-t border-white/5 pb-safe">
        <div className="px-6 max-w-xl mx-auto space-y-2"><p>&copy; 2024 SatyaScan AI. All rights reserved.</p><p className="opacity-50 font-light">Built with Privacy-by-Design architecture for the next billion users.</p></div>
      </footer>
    </div>
  );
};

const Requirement = ({ met, text }: { met: boolean; text: string }) => (
  <span className={`text-[9px] flex items-center gap-1 transition-colors ${met ? 'text-green-400' : 'text-slate-600'}`}>
    <div className={`w-1 h-1 rounded-full ${met ? 'bg-green-400' : 'bg-slate-700'}`} /> {text}
  </span>
);

const AuthWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-600/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-[100px]"></div>
    </div>
    <div className="relative z-10 w-full max-w-md">{children}</div>
  </div>
);

export default App;
