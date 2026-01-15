import React, { useState } from 'react';
import { Video, PlayCircle, AlertTriangle } from 'lucide-react';
import { analyzeSailingVideo } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

const VideoAnalysis: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState('Analyze my tacking technique. What can I improve?');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 20 * 1024 * 1024) { // 20MB limit for client-side demo
        alert("For this demo, please use short clips under 20MB.");
        return;
      }
      setVideoFile(file);
      const url = URL.createObjectURL(file);
      setVideoPreview(url);
      setAnalysis('');
    }
  };

  const handleAnalyze = async () => {
    if (!videoFile) return;
    setLoading(true);

    try {
        // Convert to base64
        const reader = new FileReader();
        reader.readAsDataURL(videoFile);
        reader.onloadend = async () => {
            const base64String = reader.result as string;
            // Extract base64 part
            const base64Data = base64String.split(',')[1];
            
            const result = await analyzeSailingVideo(base64Data, videoFile.type, prompt);
            setAnalysis(result);
            setLoading(false);
        };
        reader.onerror = () => {
            setLoading(false);
            alert("Error reading file");
        };
    } catch (e) {
        setLoading(false);
        console.error(e);
    }
  };

  return (
    <div className="p-6 md:p-10 h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-slate-800 flex items-center justify-center gap-3">
            <Video className="text-purple-600" />
            Video Coach
          </h2>
          <p className="text-slate-600 mt-2">
            Upload a short clip of your maneuvers. Gemini 3 Pro will provide coaching feedback.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex flex-col md:flex-row gap-6">
                 {/* Video Upload Area */}
                <div className="flex-1">
                    <div className={`border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center transition-colors relative overflow-hidden ${videoPreview ? 'border-purple-500 bg-black' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'}`}>
                    {!videoPreview ? (
                        <label className="cursor-pointer flex flex-col items-center w-full h-full justify-center">
                        <Video size={48} className="text-slate-400 mb-4" />
                        <span className="text-slate-600 font-medium">Upload Video Clip</span>
                        <span className="text-slate-400 text-sm mt-1">MP4 or WebM (Max 20MB)</span>
                        <input type="file" accept="video/mp4,video/webm" onChange={handleFileChange} className="hidden" />
                        </label>
                    ) : (
                        <video controls className="w-full h-full object-contain">
                            <source src={videoPreview} type={videoFile?.type} />
                        </video>
                    )}
                    </div>
                </div>

                {/* Controls */}
                <div className="flex-1 flex flex-col space-y-4">
                     <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 flex items-start gap-3">
                        <AlertTriangle className="text-yellow-600 shrink-0 mt-1" size={18} />
                        <p className="text-sm text-yellow-700">
                            For best results, upload clips shorter than 10 seconds focusing on a specific action (e.g., winch grinding, tacking, sail trim).
                        </p>
                     </div>
                     
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">What should the AI look for?</label>
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm"
                            rows={4}
                        />
                    </div>
                    <button
                        onClick={handleAnalyze}
                        disabled={!videoFile || loading}
                        className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
                    >
                        {loading ? 'Analyzing Video Frames...' : <><PlayCircle size={20} /> Analyze Clip</>}
                    </button>
                </div>
            </div>
          </div>

          {/* Output */}
          {analysis && (
              <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200 animate-fade-in">
                <h3 className="text-2xl font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">Coaching Feedback</h3>
                <div className="prose prose-slate max-w-none">
                    <ReactMarkdown>{analysis}</ReactMarkdown>
                </div>
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoAnalysis;