import React, { useState, useEffect } from 'react';
import { Search, Zap, HelpCircle, CheckCircle, XCircle, ArrowRight, BookOpen, Bookmark, Trash2 } from 'lucide-react';
import { getFastDefinition, generateQuizQuestion } from '../services/geminiService';
import { QuizQuestion, EncyclopediaEntry } from '../types';

const Encyclopedia: React.FC = () => {
  // Mode State
  const [mode, setMode] = useState<'SEARCH' | 'QUIZ'>('SEARCH');

  // Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [result, setResult] = useState<EncyclopediaEntry | null>(null);
  const [loading, setLoading] = useState(false);

  // Saved Entries State
  const [savedEntries, setSavedEntries] = useState<EncyclopediaEntry[]>([]);

  // Load saved entries on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('sailmate_saved_entries');
      if (saved) {
        setSavedEntries(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Error loading saved entries", e);
    }
  }, []);

  // Save/Unsave Logic
  const toggleSave = (entry: EncyclopediaEntry) => {
    const exists = savedEntries.some(e => e.term === entry.term);
    let newEntries;
    if (exists) {
      newEntries = savedEntries.filter(e => e.term !== entry.term);
    } else {
      newEntries = [entry, ...savedEntries];
    }
    setSavedEntries(newEntries);
    localStorage.setItem('sailmate_saved_entries', JSON.stringify(newEntries));
  };

  const isEntrySaved = (term: string) => savedEntries.some(e => e.term === term);

  // Quiz State
  const [quizQuestion, setQuizQuestion] = useState<QuizQuestion | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    const def = await getFastDefinition(searchTerm);
    setResult({ term: searchTerm, definition: def });
    setLoading(false);
  };

  const loadNewQuestion = async () => {
    setQuizLoading(true);
    setIsAnswered(false);
    setSelectedAnswer(null);
    setQuizQuestion(null);
    const q = await generateQuizQuestion();
    setQuizQuestion(q);
    setQuizLoading(false);
  };

  const handleAnswerSelect = (option: string) => {
    if (isAnswered || !quizQuestion) return;
    setSelectedAnswer(option);
    setIsAnswered(true);
    if (option === quizQuestion.correctAnswer) {
        setScore(score + 1);
    }
  };

  const commonTerms = [
    "Starboard", "Port", "Tacking", "Gybing", "Keel", "Draft", "Bowline",
    "Leeward", "Windward", "Heaving to", "Reefing", "Sheet", "Halyard", 
    "Boom", "Mast", "Rudder", "Tiller", "Fender", "Cleat", "Winch", 
    "Points of Sail", "Apparent Wind", "True Wind", "Tell-tales", "Vang"
  ];

  return (
    <div className="p-6 md:p-10 h-full flex flex-col bg-slate-50 overflow-y-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
            <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <Zap className="text-yellow-500" fill="currentColor" />
            Fast Encyclopedia
            </h2>
            <p className="text-slate-600 mt-2">
            Instant definitions, personal bookmarks, and knowledge testing.
            </p>
        </div>
        
        <div className="flex bg-white rounded-lg p-1 shadow-sm border border-slate-200">
            <button 
                onClick={() => setMode('SEARCH')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${mode === 'SEARCH' ? 'bg-blue-100 text-blue-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
                Search
            </button>
            <button 
                onClick={() => { setMode('QUIZ'); if(!quizQuestion) loadNewQuestion(); }}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${mode === 'QUIZ' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
                <HelpCircle size={16} />
                Quiz Mode
            </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto w-full">
        
        {/* SEARCH MODE */}
        {mode === 'SEARCH' && (
            <div className="animate-fade-in space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <form onSubmit={handleSearch} className="relative mb-6">
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search for a term (e.g., 'Heeling')"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-lg transition-all"
                    />
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" />
                    <button 
                        type="submit"
                        disabled={loading}
                        className="absolute right-2 top-2 bottom-2 bg-blue-600 text-white px-6 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                        {loading ? 'Searching...' : 'Define'}
                    </button>
                    </form>

                    {result && (
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 animate-fade-in relative">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-xl font-bold text-slate-800 capitalize">{result.term}</h3>
                            <button 
                                onClick={() => toggleSave(result)}
                                className={`p-2 rounded-full transition-colors ${isEntrySaved(result.term) ? 'text-blue-600 bg-blue-100' : 'text-slate-400 hover:bg-blue-100 hover:text-blue-500'}`}
                                title={isEntrySaved(result.term) ? "Remove from favorites" : "Save to favorites"}
                            >
                                <Bookmark fill={isEntrySaved(result.term) ? "currentColor" : "none"} size={20} />
                            </button>
                        </div>
                        <p className="text-slate-700 leading-relaxed text-lg pr-8">{result.definition}</p>
                    </div>
                    )}

                    <div className="mt-6">
                        <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Popular Terms</h4>
                        <div className="flex flex-wrap gap-2">
                        {commonTerms.map(term => (
                            <button
                            key={term}
                            onClick={() => { setSearchTerm(term); handleSearch({ preventDefault: () => {} } as any); }}
                            className="px-4 py-2 bg-slate-100 hover:bg-blue-100 text-slate-600 hover:text-blue-700 rounded-full text-sm transition-colors"
                            >
                            {term}
                            </button>
                        ))}
                        </div>
                    </div>
                </div>

                {savedEntries.length > 0 && (
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Bookmark size={14} /> Saved Entries ({savedEntries.length})
                        </h4>
                        <div className="grid grid-cols-1 gap-3">
                            {savedEntries.map((entry, idx) => (
                                <div key={idx} className="group p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all flex justify-between items-start">
                                    <div 
                                        onClick={() => { setResult(entry); setSearchTerm(entry.term); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                        className="cursor-pointer flex-1"
                                    >
                                        <h5 className="font-bold text-slate-800 text-lg group-hover:text-blue-700">{entry.term}</h5>
                                        <p className="text-slate-500 text-sm mt-1 line-clamp-2">{entry.definition}</p>
                                    </div>
                                    <button 
                                        onClick={() => toggleSave(entry)}
                                        className="ml-4 p-2 text-slate-300 hover:text-red-500 transition-colors"
                                        title="Remove"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        )}

        {/* QUIZ MODE */}
        {mode === 'QUIZ' && (
            <div className="bg-white rounded-2xl shadow-lg border border-indigo-100 overflow-hidden animate-fade-in">
                <div className="bg-indigo-600 p-6 text-white flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-bold">Nautical Knowledge Check</h3>
                        <p className="text-indigo-200 text-sm">Test your skills with AI-generated questions</p>
                    </div>
                    <div className="text-right">
                        <span className="block text-xs uppercase tracking-wider opacity-70">Current Score</span>
                        <span className="text-3xl font-bold">{score}</span>
                    </div>
                </div>

                <div className="p-8">
                    {quizLoading ? (
                        <div className="flex flex-col items-center justify-center h-64 space-y-4">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                            <p className="text-slate-500">Generating a challenge for you...</p>
                        </div>
                    ) : quizQuestion ? (
                        <div className="animate-fade-in">
                            <h4 className="text-xl font-semibold text-slate-800 mb-6 leading-relaxed">
                                {quizQuestion.question}
                            </h4>

                            <div className="space-y-3 mb-8">
                                {quizQuestion.options.map((option, idx) => {
                                    const isSelected = selectedAnswer === option;
                                    const isCorrect = option === quizQuestion.correctAnswer;
                                    
                                    let btnClass = "border-slate-200 hover:bg-slate-50 text-slate-700";
                                    if (isAnswered) {
                                        if (isCorrect) btnClass = "bg-green-100 border-green-300 text-green-800 font-medium";
                                        else if (isSelected) btnClass = "bg-red-100 border-red-300 text-red-800";
                                        else btnClass = "opacity-50 border-slate-100";
                                    } else if (isSelected) {
                                        btnClass = "bg-indigo-50 border-indigo-300 text-indigo-700";
                                    }

                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => handleAnswerSelect(option)}
                                            disabled={isAnswered}
                                            className={`w-full text-left p-4 rounded-xl border-2 transition-all flex justify-between items-center ${btnClass}`}
                                        >
                                            <span>{option}</span>
                                            {isAnswered && isCorrect && <CheckCircle size={20} className="text-green-600" />}
                                            {isAnswered && isSelected && !isCorrect && <XCircle size={20} className="text-red-600" />}
                                        </button>
                                    );
                                })}
                            </div>

                            {isAnswered && (
                                <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 animate-fade-in">
                                    <h5 className="font-bold text-slate-800 mb-2">Explanation</h5>
                                    <p className="text-slate-600 mb-4">{quizQuestion.explanation}</p>
                                    <button 
                                        onClick={loadNewQuestion}
                                        className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2"
                                    >
                                        Next Question <ArrowRight size={18} />
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-slate-500">Ready to start?</p>
                            <button onClick={loadNewQuestion} className="mt-4 text-indigo-600 font-medium">Load Question</button>
                        </div>
                    )}
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default Encyclopedia;