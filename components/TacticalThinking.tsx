import React, { useState } from 'react';
import { BrainCircuit, Lightbulb } from 'lucide-react';
import { getTacticalAnalysis } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

const TacticalThinking: React.FC = () => {
  const [scenario, setScenario] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);

  const presets = [
    "I'm approaching the leeward mark in a fleet of 20 boats, wind is 15 knots, current is against us. What is the optimal rounding strategy?",
    "Explain the physics of lift on a keel when moving at 6 knots with 10 degrees of heel versus 20 degrees.",
    "Formulate a heavy weather survival strategy for a 40ft sloop caught in a Force 9 gale in the North Atlantic."
  ];

  const handleThink = async () => {
    if (!scenario.trim()) return;
    setLoading(true);
    setAnalysis('');
    
    // Artificial delay to show "Thinking" state visually better if API is too fast
    const result = await getTacticalAnalysis(scenario);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="p-6 md:p-10 h-full overflow-y-auto bg-slate-50">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <BrainCircuit className="text-indigo-600" />
            Tactical Deep Dive
          </h2>
          <p className="text-slate-600 mt-2">
            Leveraging Gemini 3 Pro's <strong>Thinking Mode</strong> (32k token budget) for complex reasoning and physics calculations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-4">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="font-semibold text-slate-700 mb-3">Complex Scenarios</h3>
                <div className="space-y-2">
                    {presets.map((p, i) => (
                        <button 
                            key={i}
                            onClick={() => setScenario(p)}
                            className="w-full text-left text-sm p-3 rounded-lg bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 transition-colors border border-slate-100"
                        >
                            {p.substring(0, 60)}...
                        </button>
                    ))}
                </div>
             </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-6">
                <textarea
                    value={scenario}
                    onChange={(e) => setScenario(e.target.value)}
                    placeholder="Describe a complex tactical situation or physics problem..."
                    className="w-full p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none min-h-[120px] text-base"
                />
                <div className="mt-4 flex justify-end">
                    <button
                        onClick={handleThink}
                        disabled={loading || !scenario.trim()}
                        className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center gap-2"
                    >
                        {loading ? (
                            <>
                                <span className="animate-pulse">Thinking deeply...</span>
                            </>
                        ) : (
                            <>
                                <Lightbulb size={18} />
                                Solve with Thinking Mode
                            </>
                        )}
                    </button>
                </div>
            </div>

            {analysis && (
                <div className="bg-indigo-50 border border-indigo-100 p-8 rounded-xl animate-fade-in relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <BrainCircuit size={100} />
                    </div>
                    <h3 className="text-xl font-bold text-indigo-900 mb-4">Strategic Analysis</h3>
                    <div className="prose prose-indigo max-w-none">
                        <ReactMarkdown>{analysis}</ReactMarkdown>
                    </div>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TacticalThinking;