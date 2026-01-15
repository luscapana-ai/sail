import React, { useState, useEffect } from 'react';
import { Newspaper, ExternalLink, RefreshCw, Anchor, Globe, Trophy } from 'lucide-react';
import { getSailingNews } from '../services/geminiService';
import { SearchGroundingResult } from '../types';
import ReactMarkdown from 'react-markdown';

const NewsCenter: React.FC = () => {
  const [category, setCategory] = useState('Top Stories');
  const [newsData, setNewsData] = useState<{ summary: string; articles: SearchGroundingResult[] } | null>(null);
  const [loading, setLoading] = useState(false);

  const categories = [
    { name: 'Top Stories', icon: <Globe size={16} /> },
    { name: 'Racing', icon: <Trophy size={16} /> },
    { name: 'America\'s Cup', icon: <Trophy size={16} /> },
    { name: 'Vendée Globe', icon: <Globe size={16} /> },
    { name: 'Cruising', icon: <Anchor size={16} /> },
    { name: 'Sailing Tech', icon: <Newspaper size={16} /> },
  ];

  const fetchNews = async (cat: string) => {
    setLoading(true);
    setCategory(cat);
    
    let query = `Sailing news about ${cat}`;
    if (cat === 'Top Stories') query = 'Latest international sailing news regattas and industry';
    
    const result = await getSailingNews(query);
    setNewsData(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchNews('Top Stories');
  }, []);

  return (
    <div className="p-6 md:p-10 h-full flex flex-col overflow-y-auto">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <Newspaper className="text-blue-600" />
            Sailing News Center
          </h2>
          <p className="text-slate-600 mt-2">
            Curated updates from around the sailing world, powered by Gemini Search.
          </p>
        </div>
        <button 
          onClick={() => fetchNews(category)} 
          disabled={loading}
          className="p-2 bg-slate-200 text-slate-600 rounded-full hover:bg-slate-300 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Categories Sidebar/Top bar */}
        <div className="lg:w-1/4">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="p-4 bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                Categories
             </div>
             <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible">
                {categories.map((cat) => (
                    <button
                        key={cat.name}
                        onClick={() => fetchNews(cat.name)}
                        className={`flex items-center gap-3 px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap lg:whitespace-normal w-full text-left ${
                            category === cat.name 
                                ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' 
                                : 'text-slate-600 hover:bg-slate-50 border-l-4 border-transparent'
                        }`}
                    >
                        {cat.icon}
                        {cat.name}
                    </button>
                ))}
             </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:w-3/4">
            {loading ? (
                 <div className="bg-white p-12 rounded-xl shadow-sm border border-slate-200 min-h-[400px] flex flex-col items-center justify-center space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <p className="text-slate-500">Fetching latest {category} updates...</p>
                 </div>
            ) : newsData ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Summary Article */}
                    <div className="lg:col-span-2 bg-white p-8 rounded-xl shadow-sm border border-slate-200 animate-fade-in">
                        <h3 className="text-2xl font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">
                            Latest Headlines: {category}
                        </h3>
                        <div className="prose prose-slate max-w-none prose-a:text-blue-600">
                            <ReactMarkdown>{newsData.summary}</ReactMarkdown>
                        </div>
                    </div>

                    {/* Sources Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 h-full">
                            <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                                <ExternalLink size={16} />
                                Sources
                            </h4>
                            {newsData.articles.length > 0 ? (
                                <ul className="space-y-3">
                                    {newsData.articles.map((article, idx) => (
                                        <li key={idx} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                            <a 
                                                href={article.url} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="block"
                                            >
                                                <span className="text-sm font-semibold text-blue-700 hover:underline line-clamp-2 mb-1">
                                                    {article.title}
                                                </span>
                                                <span className="text-xs text-slate-400 block truncate">
                                                    {new URL(article.url).hostname.replace('www.', '')}
                                                </span>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-slate-500 italic">No direct sources found for this summary.</p>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                 <div className="bg-white p-12 rounded-xl shadow-sm border border-slate-200 min-h-[400px] flex flex-col items-center justify-center space-y-4">
                    <Newspaper size={48} className="text-slate-300" />
                    <p className="text-slate-500">Select a category to view news.</p>
                 </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default NewsCenter;