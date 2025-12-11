import React, { useState, useRef } from 'react';
import { Camera, MapPin, Loader2, CheckCircle2, AlertOctagon } from 'lucide-react';
import { IssueCategory, Report } from '../types';
import { analyzeReportImage } from '../services/geminiService';

interface ReportFormProps {
  onSubmit: (report: Omit<Report, 'id' | 'timestamp' | 'reporterId' | 'status'>) => void;
  onCancel: () => void;
}

const ReportForm: React.FC<ReportFormProps> = ({ onSubmit, onCancel }) => {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [category, setCategory] = useState<IssueCategory>(IssueCategory.CLOGGED_DRAIN);
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('LOW');
  const [location, setLocation] = useState({ lat: 13.0827, lng: 80.2707, wardName: 'Detecting...' });
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        setImage(base64String);
        
        // Trigger Gemini Analysis
        setIsAnalyzing(true);
        // Remove data URL prefix for API
        const base64Data = base64String.split(',')[1];
        const analysis = await analyzeReportImage(base64Data);
        
        if (analysis) {
          setCategory(analysis.category as IssueCategory || IssueCategory.OTHER);
          setSeverity(analysis.severity as any || 'MEDIUM');
          setAiSuggestion(analysis.description);
          setDescription(prev => prev || analysis.description); // Auto-fill if empty
        }
        setIsAnalyzing(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      category,
      description,
      imageUrl: image || undefined,
      location,
      severity,
      aiAnalysis: aiSuggestion || undefined
    });
  };

  const handleGetLocation = () => {
    setLocation({ ...location, wardName: 'Locating...' });
    setTimeout(() => {
        // Simulating getting GPS in Perungudi for this demo
        setLocation({ lat: 12.9654, lng: 80.2461, wardName: 'Perungudi (Ward 168)' });
    }, 1500);
  };

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 bg-white rounded-xl shadow-sm border border-slate-100">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Report an Issue</h2>
        <p className="text-slate-500">Help keep Chennai flood-free. Earn credits for verified reports.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Image Upload Section */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Evidence Photo</label>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`
              relative w-full h-48 rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden
              ${image ? 'border-blue-500 bg-slate-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'}
            `}
          >
            {image ? (
              <img src={image} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <>
                <div className="bg-blue-50 p-3 rounded-full mb-2">
                  <Camera className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-sm text-slate-600 font-medium">Tap to take photo or upload</p>
                <p className="text-xs text-slate-400 mt-1">Supports JPG, PNG</p>
              </>
            )}
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handleImageUpload}
            />
            
            {isAnalyzing && (
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center text-white flex-col gap-2">
                <Loader2 className="w-8 h-8 animate-spin" />
                <span className="font-medium text-sm">Gemini AI is analyzing...</span>
              </div>
            )}
          </div>
          
          {aiSuggestion && (
            <div className="bg-purple-50 border border-purple-100 p-3 rounded-lg flex items-start gap-3 animate-in fade-in">
                <AlertOctagon className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                <div>
                    <p className="text-xs font-bold text-purple-700 uppercase mb-1">AI Detected</p>
                    <p className="text-sm text-purple-900">{aiSuggestion}</p>
                </div>
            </div>
          )}
        </div>

        {/* Location Section */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Location</label>
          <div className="flex gap-2">
            <div className="flex-1 px-3 py-2 bg-slate-100 rounded-lg text-slate-600 flex items-center gap-2 border border-slate-200">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span className="text-sm truncate">{location.wardName}</span>
            </div>
            <button 
                type="button"
                onClick={handleGetLocation}
                className="px-4 py-2 bg-blue-100 text-blue-700 text-sm font-medium rounded-lg hover:bg-blue-200 transition-colors"
            >
                Get GPS
            </button>
          </div>
        </div>

        {/* Category & Severity */}
        <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Category</label>
                <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value as IssueCategory)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                >
                    {Object.values(IssueCategory).map((cat) => (
                        <option key={cat} value={cat}>{cat.replace('_', ' ')}</option>
                    ))}
                </select>
            </div>
            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Severity</label>
                <select 
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                >
                    <option value="LOW">Low - Monitor</option>
                    <option value="MEDIUM">Medium - Needs Attention</option>
                    <option value="HIGH">High - Urgent</option>
                    <option value="CRITICAL">Critical - Immediate Action</option>
                </select>
            </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue..."
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm resize-none"
            />
        </div>

        {/* Actions */}
        <div className="pt-4 flex gap-3">
            <button 
                type="button"
                onClick={onCancel}
                className="flex-1 px-4 py-3 text-slate-600 font-medium bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
                Cancel
            </button>
            <button 
                type="submit"
                className="flex-[2] px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg shadow-blue-500/30 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
                <CheckCircle2 className="w-5 h-5" />
                Submit Report
            </button>
        </div>
      </form>
    </div>
  );
};

export default ReportForm;