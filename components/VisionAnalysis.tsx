import React, { useState } from 'react';
import { Upload, Image as ImageIcon, CheckCircle, AlertCircle } from 'lucide-react';
import { analyzeSailingImage } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

const VisionAnalysis: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState('Identify this part of the boat and explain its function.');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size too large. Please upload an image under 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setAnalysis('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    // Remove Data URL prefix
    const base64Data = image.split(',')[1];
    const result = await analyzeSailingImage(base64Data, prompt);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="p-6 md:p-10 h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-slate-800 flex items-center justify-center gap-3">
            <ImageIcon className="text-blue-600" />
            Visual Diagnostics
          </h2>
          <p className="text-slate-600 mt-2">
            Upload a photo of a broken part, a cloud formation, or a rigging setup. Gemini 3 Pro will analyze it.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className={`border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center transition-colors ${image ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'}`}>
              {!image ? (
                <label className="cursor-pointer flex flex-col items-center w-full h-full justify-center">
                  <Upload size={48} className="text-slate-400 mb-4" />
                  <span className="text-slate-600 font-medium">Click to upload Image</span>
                  <span className="text-slate-400 text-sm mt-1">JPG or PNG (Max 5MB)</span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              ) : (
                <div className="relative w-full h-full p-2">
                  <img src={image} alt="Uploaded" className="w-full h-full object-contain rounded-lg" />
                  <button 
                    onClick={() => { setImage(null); setAnalysis(''); }}
                    className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-md"
                  >
                    <AlertCircle size={20} />
                  </button>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Analysis Prompt</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                  rows={3}
                />
              </div>
              <button
                onClick={handleAnalyze}
                disabled={!image || loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
              >
                {loading ? (
                   <>Processing...</>
                ) : (
                   <><CheckCircle size={20} /> Analyze Image</>
                )}
              </button>
            </div>
          </div>

          {/* Results Section */}
          <div className="bg-slate-800 text-slate-100 p-6 rounded-2xl shadow-lg h-fit min-h-[400px]">
             <h3 className="text-lg font-semibold mb-4 text-blue-300 border-b border-slate-700 pb-2">Analysis Results</h3>
             {loading ? (
                <div className="flex flex-col items-center justify-center h-64 space-y-4 text-slate-400">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400"></div>
                    <p>Gemini is examining your image...</p>
                </div>
             ) : analysis ? (
                <div className="prose prose-invert prose-sm max-w-none animate-fade-in">
                    <ReactMarkdown>{analysis}</ReactMarkdown>
                </div>
             ) : (
                <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                    <ImageIcon size={48} className="mb-4 opacity-50" />
                    <p>No analysis generated yet.</p>
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisionAnalysis;