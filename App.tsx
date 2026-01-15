import React, { useState, useEffect } from 'react';
import { ViewState } from './types';
import { 
  Anchor, 
  BookOpen, 
  ShoppingBag, 
  MessageCircle, 
  Camera, 
  Video, 
  BrainCircuit, 
  MapPin,
  Wind,
  Menu,
  X,
  ClipboardList,
  Lightbulb,
  Newspaper
} from 'lucide-react';
import { getDailySailingTip } from './services/geminiService';

// Components
import Encyclopedia from './components/Encyclopedia';
import Marketplace from './components/Marketplace';
import ChatBot from './components/ChatBot';
import VisionAnalysis from './components/VisionAnalysis';
import VideoAnalysis from './components/VideoAnalysis';
import TacticalThinking from './components/TacticalThinking';
import LocationFinder from './components/LocationFinder';
import ChecklistGenerator from './components/ChecklistGenerator';
import NewsCenter from './components/NewsCenter';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.HOME);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [dailyTip, setDailyTip] = useState<string>('');

  useEffect(() => {
    // Fetch a new tip when the app loads
    const fetchTip = async () => {
        const tip = await getDailySailingTip();
        setDailyTip(tip);
    };
    fetchTip();
  }, []);

  const navItems = [
    { view: ViewState.NEWS, label: 'News Center', icon: <Newspaper size={20} /> },
    { view: ViewState.ENCYCLOPEDIA, label: 'Encyclopedia', icon: <BookOpen size={20} /> },
    { view: ViewState.MARKETPLACE, label: 'Marketplace', icon: <ShoppingBag size={20} /> },
    { view: ViewState.CHECKLIST, label: 'Checklists', icon: <ClipboardList size={20} /> },
    { view: ViewState.CHAT, label: 'SailBot Chat', icon: <MessageCircle size={20} /> },
    { view: ViewState.VISION, label: 'Visual ID', icon: <Camera size={20} /> },
    { view: ViewState.VIDEO, label: 'Video Coach', icon: <Video size={20} /> },
    { view: ViewState.TACTICS, label: 'Tactics (Deep)', icon: <BrainCircuit size={20} /> },
    { view: ViewState.LOCATIONS, label: 'Marina Finder', icon: <MapPin size={20} /> },
  ];

  const renderContent = () => {
    switch (currentView) {
      case ViewState.NEWS: return <NewsCenter />;
      case ViewState.ENCYCLOPEDIA: return <Encyclopedia />;
      case ViewState.MARKETPLACE: return <Marketplace />;
      case ViewState.CHECKLIST: return <ChecklistGenerator />;
      case ViewState.CHAT: return <ChatBot />;
      case ViewState.VISION: return <VisionAnalysis />;
      case ViewState.VIDEO: return <VideoAnalysis />;
      case ViewState.TACTICS: return <TacticalThinking />;
      case ViewState.LOCATIONS: return <LocationFinder />;
      case ViewState.HOME:
      default:
        return (
          <div className="flex flex-col items-center h-full text-center p-8 space-y-8 animate-fade-in overflow-y-auto">
            <div className="mt-8 flex flex-col items-center">
                <div className="bg-blue-100 p-6 rounded-full mb-6">
                <Anchor size={64} className="text-blue-600" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-slate-800 tracking-tight">
                Welcome to SailMate
                </h1>
                <p className="text-xl text-slate-600 max-w-2xl mt-4">
                Your AI-powered companion for everything nautical.
                </p>
            </div>

            {/* Daily Captain's Briefing Card */}
            <div className="w-full max-w-3xl bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl p-6 text-left shadow-xl relative overflow-hidden group hover:shadow-2xl transition-all">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Wind size={100} className="text-white" />
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-wider text-xs mb-2">
                        <Lightbulb size={14} />
                        <span>Captain's Daily Briefing</span>
                    </div>
                    <p className="text-white text-lg md:text-xl font-medium leading-relaxed font-serif italic">
                        "{dailyTip || 'Loading daily sailing wisdom...'}"
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-4xl">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => setCurrentView(item.view)}
                  className="p-6 bg-white border border-slate-200 rounded-xl hover:shadow-lg hover:border-blue-300 transition-all group flex flex-col items-center"
                >
                  <div className="text-slate-400 group-hover:text-blue-600 mb-3 transition-colors">
                    {item.icon}
                  </div>
                  <span className="font-semibold text-slate-700">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar Navigation (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white border-r border-slate-800">
        <div className="p-6 flex items-center space-x-3 border-b border-slate-800 cursor-pointer" onClick={() => setCurrentView(ViewState.HOME)}>
          <Wind className="text-blue-400" />
          <span className="text-xl font-bold tracking-wider">SailMate</span>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            <li className="mb-2">
               <button
                onClick={() => setCurrentView(ViewState.HOME)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  currentView === ViewState.HOME ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Anchor size={20} />
                <span>Home</span>
              </button>
            </li>
            <div className="h-px bg-slate-800 my-2 mx-4"></div>
            {navItems.map((item) => (
              <li key={item.label}>
                <button
                  onClick={() => setCurrentView(item.view)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    currentView === item.view ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
          Powered by Gemini 3.0
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-slate-900 text-white z-50 flex items-center justify-between p-4 shadow-md">
         <div className="flex items-center space-x-2" onClick={() => setCurrentView(ViewState.HOME)}>
          <Wind className="text-blue-400" />
          <span className="font-bold text-lg">SailMate</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-slate-900 z-40 pt-20 px-4">
          <nav className="flex flex-col space-y-2">
             <button
                onClick={() => { setCurrentView(ViewState.HOME); setIsMobileMenuOpen(false); }}
                className="flex items-center space-x-3 px-4 py-4 rounded-lg bg-slate-800 text-white"
              >
                <Anchor size={20} />
                <span>Home</span>
              </button>
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => { setCurrentView(item.view); setIsMobileMenuOpen(false); }}
                className={`flex items-center space-x-3 px-4 py-4 rounded-lg ${
                  currentView === item.view ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto w-full pt-16 md:pt-0">
        <div className="h-full w-full max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;