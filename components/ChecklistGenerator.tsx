import React, { useState } from 'react';
import { ClipboardList, CheckSquare, PlusCircle, RefreshCw, Trash2 } from 'lucide-react';
import { generateSailingChecklist } from '../services/geminiService';
import { ChecklistItem } from '../types';

const ChecklistGenerator: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(false);

  const presets = [
    "Pre-departure (Day Sail)",
    "Heavy Weather Preparation",
    "Leaving Boat at Anchor",
    "Winterizing Diesel Engine",
    "Safety Briefing for New Crew",
    "Man Overboard (MOB) Drill",
    "Provisioning for Weekend Trip",
    "Standing Rigging Inspection",
    "Night Sailing Preparation",
    "Docking in High Winds"
  ];

  const handleGenerate = async (selectedTopic?: string) => {
    const query = selectedTopic || topic;
    if (!query.trim()) return;

    setLoading(true);
    // If selecting a preset, update the input too
    if (selectedTopic) setTopic(selectedTopic);
    
    setChecklist([]); // Clear previous
    const items = await generateSailingChecklist(query);
    setChecklist(items);
    setLoading(false);
  };

  const toggleItem = (index: number) => {
    const updated = [...checklist];
    updated[index].isCompleted = !updated[index].isCompleted;
    setChecklist(updated);
  };

  const progress = checklist.length > 0 
    ? Math.round((checklist.filter(i => i.isCompleted).length / checklist.length) * 100) 
    : 0;

  // Group items by category
  const groupedItems = checklist.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, ChecklistItem[]>);

  return (
    <div className="p-6 md:p-10 h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <ClipboardList className="text-teal-600" />
            Smart Checklists
          </h2>
          <p className="text-slate-600 mt-2">
            Generate custom, context-aware checklists for any sailing situation using Gemini.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Controls */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <label className="block text-sm font-medium text-slate-700 mb-2">Create New Checklist</label>
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Crossing the Gulf Stream"
                  className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
                <button
                  onClick={() => handleGenerate()}
                  disabled={loading || !topic}
                  className="bg-teal-600 text-white p-2 rounded-lg hover:bg-teal-700 disabled:opacity-50"
                >
                  <PlusCircle size={20} />
                </button>
              </div>

              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Quick Presets</h4>
              <div className="space-y-2">
                {presets.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => handleGenerate(preset)}
                    className="w-full text-left text-sm p-2 rounded hover:bg-teal-50 text-slate-600 transition-colors flex items-center gap-2"
                  >
                    <CheckSquare size={14} className="text-teal-400" />
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {checklist.length > 0 && (
                <div className="bg-teal-50 p-6 rounded-xl border border-teal-100 text-center">
                    <h3 className="text-2xl font-bold text-teal-800 mb-1">{progress}%</h3>
                    <div className="w-full bg-teal-200 rounded-full h-2 mb-2">
                        <div className="bg-teal-600 h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    </div>
                    <p className="text-sm text-teal-700 font-medium">Completion Status</p>
                    <button 
                        onClick={() => setChecklist([])}
                        className="mt-4 text-xs text-red-500 hover:text-red-700 flex items-center justify-center gap-1 w-full"
                    >
                        <Trash2 size={12} /> Clear Checklist
                    </button>
                </div>
            )}
          </div>

          {/* List Display */}
          <div className="lg:col-span-2">
            {loading ? (
              <div className="bg-white p-12 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center justify-center text-slate-400 min-h-[400px]">
                <RefreshCw className="animate-spin mb-4 text-teal-500" size={32} />
                <p>Generating detailed checklist...</p>
              </div>
            ) : checklist.length > 0 ? (
              <div className="space-y-6 animate-fade-in">
                {Object.entries(groupedItems).map(([category, items]: [string, ChecklistItem[]], catIdx) => (
                  <div key={catIdx} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 font-semibold text-slate-700">
                      {category}
                    </div>
                    <div className="divide-y divide-slate-100">
                      {items.map((item, idx) => {
                         // Find original index to update state correctly
                         const originalIndex = checklist.indexOf(item);
                         return (
                            <div 
                                key={idx} 
                                onClick={() => toggleItem(originalIndex)}
                                className={`p-4 flex items-start gap-4 cursor-pointer transition-colors ${item.isCompleted ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
                            >
                                <div className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${item.isCompleted ? 'bg-teal-500 border-teal-500 text-white' : 'border-slate-300 bg-white'}`}>
                                    {item.isCompleted && <CheckSquare size={14} />}
                                </div>
                                <span className={`${item.isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                    {item.task}
                                </span>
                            </div>
                         );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-12 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center justify-center text-slate-400 min-h-[400px]">
                <ClipboardList className="mb-4 opacity-20" size={64} />
                <p>Select a preset or type a scenario to generate a checklist.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChecklistGenerator;