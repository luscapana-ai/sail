import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Star } from 'lucide-react';
import { findSailingLocations } from '../services/geminiService';
import { MapGroundingResult } from '../types';

const LocationFinder: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ text: string; places: MapGroundingResult[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    // Get user location for grounding bias
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => console.log("Location access denied or error", error)
      );
    }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    const result = await findSailingLocations(query, location?.lat, location?.lng);
    setResults(result);
    setLoading(false);
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
          <MapPin className="text-red-500" />
          Marina & Service Finder
        </h2>
        <p className="text-slate-600 mt-2">
          Find nearby marinas, chandleries, and schools using Gemini Maps Grounding.
        </p>
      </div>

      <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
        {/* Search Sidebar */}
        <div className="w-full md:w-1/3 flex flex-col space-y-4">
          <form onSubmit={handleSearch} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
             <div className="relative">
                <input 
                    type="text" 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g., Sail repair near Miami"
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
                <Navigation className="absolute left-3 top-3.5 text-slate-400" size={18} />
             </div>
             <button 
                type="submit"
                disabled={loading}
                className="w-full mt-3 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg transition-colors font-medium disabled:opacity-50"
             >
                {loading ? 'Locating...' : 'Find Locations'}
             </button>
          </form>

          {results?.places && results.places.length > 0 && (
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                {results.places.map((place, idx) => (
                    <div key={idx} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 hover:border-red-300 transition-colors">
                        <h4 className="font-bold text-slate-800">{place.title}</h4>
                        <div className="flex items-center gap-1 text-slate-400 text-sm mt-1 mb-2">
                            <MapPin size={14} />
                            <span>See Google Maps</span>
                        </div>
                        {/* Note: Maps grounding returns titles/place IDs primarily for checking on Maps */}
                    </div>
                ))}
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-slate-100 rounded-2xl border border-slate-200 p-6 overflow-y-auto">
            {loading ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mb-4"></div>
                    <p>Searching geographical database...</p>
                </div>
            ) : results ? (
                <div className="max-w-3xl">
                    <h3 className="text-xl font-bold text-slate-800 mb-4">AI Summary</h3>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-line">{results.text}</p>
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <MapPin size={64} className="opacity-20 mb-4" />
                    <p>Enter a query to find nautical services.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default LocationFinder;