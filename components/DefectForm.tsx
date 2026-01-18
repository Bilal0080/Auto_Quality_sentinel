import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Variant, DefectType, DefectRecord, DefectMedia, getDefectSeverity, DefectSeverity } from '../types';
import { autoDetectDefect } from '../services/geminiService';

interface DefectFormProps {
  onSubmit: (record: Omit<DefectRecord, 'id' | 'timestamp'>) => void;
  onCancel: () => void;
}

const DefectForm: React.FC<DefectFormProps> = ({ onSubmit, onCancel }) => {
  const [variant, setVariant] = useState<Variant>(Variant.COROLLA);
  const [bodyNo, setBodyNo] = useState('');
  const [defectType, setDefectType] = useState<DefectType>(DefectType.DENT);
  const [quantity, setQuantity] = useState(1);
  const [details, setDetails] = useState('');
  const [media, setMedia] = useState<DefectMedia | undefined>(undefined);
  const [isUploading, setIsUploading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [aiFilledFields, setAiFilledFields] = useState<string[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const predictedSeverity = useMemo(() => getDefectSeverity(defectType), [defectType]);

  const handleSmartScan = async (imageData: string, mimeType: string) => {
    setIsScanning(true);
    setAiFilledFields([]);
    try {
      const result = await autoDetectDefect(imageData, mimeType);
      
      const updatedFields: string[] = [];
      if (result.variant) { setVariant(result.variant as Variant); updatedFields.push('variant'); }
      if (result.bodyNo) { setBodyNo(result.bodyNo); updatedFields.push('bodyNo'); }
      if (result.defectType) { setDefectType(result.defectType as DefectType); updatedFields.push('defectType'); }
      if (result.quantity) { setQuantity(result.quantity); updatedFields.push('quantity'); }
      if (result.details) { setDetails(result.details); updatedFields.push('details'); }
      
      setAiFilledFields(updatedFields);
      // Remove highlight after 3 seconds
      setTimeout(() => setAiFilledFields([]), 3000);
    } catch (err) {
      alert("AI Scan failed to extract data. Please enter manually.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("File is too large. Max size is 10MB.");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64String = result.split(',')[1];
      setMedia({
        data: base64String,
        mimeType: file.type,
      });
      setIsUploading(false);
      
      // Automatic smart scan if it's an image
      if (file.type.startsWith('image')) {
        handleSmartScan(base64String, file.type);
      }
    };
    reader.onerror = () => {
      alert("Failed to read file.");
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bodyNo.trim()) {
      return alert('Error: Mandatory Body ID Missing.');
    }
    onSubmit({ variant, bodyNo: bodyNo.toUpperCase(), defectType, quantity, details, media });
  };

  const getSeverityBadgeClass = (sev: DefectSeverity) => {
    switch (sev) {
      case DefectSeverity.CRITICAL: return 'bg-[#EB0A1E] text-white';
      case DefectSeverity.MAJOR: return 'bg-[#212121] text-white';
      default: return 'bg-[#999999] text-white';
    }
  };

  const getAiPulseClass = (fieldName: string) => 
    aiFilledFields.includes(fieldName) ? 'ring-2 ring-[#EB0A1E] animate-pulse bg-red-50' : '';

  return (
    <form onSubmit={handleSubmit} className="space-y-8 relative">
      {isScanning && (
        <div className="absolute inset-0 z-50 bg-white/60 backdrop-blur-md flex flex-col items-center justify-center rounded-3xl animate-in fade-in duration-300">
           <div className="relative mb-6">
             <div className="w-24 h-24 border-4 border-[#EB0A1E]/20 border-t-[#EB0A1E] rounded-full animate-spin"></div>
             <div className="absolute inset-0 flex items-center justify-center">
                <i className="fas fa-wand-magic-sparkles text-2xl text-[#EB0A1E] animate-bounce"></i>
             </div>
           </div>
           <p className="text-xl font-black text-[#212121] uppercase tracking-tighter">Digitizing Check-Sheet</p>
           <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] mt-2">AI Extraction in Progress...</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <i className="fas fa-car text-[#EB0A1E]"></i>
            Production Variant
          </label>
          <select 
            value={variant}
            onChange={(e) => setVariant(e.target.value as Variant)}
            className={`w-full bg-[#F7F7F7] border border-slate-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-[#EB0A1E]/10 focus:border-[#EB0A1E] transition-all font-bold text-[#212121] outline-none appearance-none ${getAiPulseClass('variant')}`}
          >
            {Object.values(Variant).map(v => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <i className="fas fa-fingerprint text-[#EB0A1E]"></i>
            Body ID / Serial <span className="text-[#EB0A1E]">*</span>
          </label>
          <input 
            type="text"
            required
            placeholder="e.g. CC-2025-X"
            value={bodyNo}
            onChange={(e) => setBodyNo(e.target.value)}
            className={`w-full bg-[#F7F7F7] border border-slate-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-[#EB0A1E]/10 focus:border-[#EB0A1E] transition-all uppercase font-black tracking-tight outline-none ${getAiPulseClass('bodyNo')}`}
          />
        </div>

        <div className="space-y-3">
          <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <i className="fas fa-search-plus text-[#EB0A1E]"></i>
            Defect Classification
          </label>
          <div className="relative">
            <select 
              value={defectType}
              onChange={(e) => setDefectType(e.target.value as DefectType)}
              className={`w-full bg-[#F7F7F7] border border-slate-200 rounded-2xl px-5 py-4 pr-32 focus:ring-4 focus:ring-[#EB0A1E]/10 focus:border-[#EB0A1E] transition-all font-bold text-[#212121] outline-none appearance-none ${getAiPulseClass('defectType')}`}
            >
              {Object.values(DefectType).map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <div className={`absolute right-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg ${getSeverityBadgeClass(predictedSeverity)}`}>
              {predictedSeverity}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <i className="fas fa-layer-group text-[#EB0A1E]"></i>
            Impact Volume
          </label>
          <div className={`flex items-center bg-[#F7F7F7] border border-slate-200 rounded-2xl px-4 ${getAiPulseClass('quantity')}`}>
            <button 
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="p-3 text-[#EB0A1E] hover:scale-125 transition-transform"
            >
              <i className="fas fa-minus-circle"></i>
            </button>
            <input 
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              className="w-full bg-transparent border-none text-center py-4 font-black text-[#212121] focus:ring-0"
              min="1"
            />
            <button 
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              className="p-3 text-[#EB0A1E] hover:scale-125 transition-transform"
            >
              <i className="fas fa-plus-circle"></i>
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
          <i className="fas fa-file-signature text-[#EB0A1E]"></i>
          Technical Observations
        </label>
        <textarea 
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Specify exact millimeter deviation or alignment coordinates..."
          className={`w-full bg-[#F7F7F7] border border-slate-200 rounded-2xl px-5 py-4 focus:ring-4 focus:ring-[#EB0A1E]/10 focus:border-[#EB0A1E] transition-all min-h-[120px] text-sm font-medium outline-none ${getAiPulseClass('details')}`}
        />
      </div>

      <div className="space-y-3">
        <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest flex items-center justify-between">
          <div className="flex items-center gap-2">
            <i className="fas fa-camera text-[#EB0A1E]"></i>
            Visual Documentation
          </div>
          {!media && (
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              className="text-[10px] font-black text-[#EB0A1E] flex items-center gap-2 hover:opacity-70"
            >
              <i className="fas fa-wand-magic-sparkles"></i>
              AI SMART SCAN
            </button>
          )}
        </label>
        
        <div className="relative group">
          {media ? (
            <div className="relative w-full aspect-video md:aspect-[21/9] bg-[#1A1A1A] rounded-3xl overflow-hidden border border-slate-200 shadow-2xl group">
              {media.mimeType.startsWith('video') ? (
                <video src={`data:${media.mimeType};base64,${media.data}`} className="w-full h-full object-contain" autoPlay loop muted />
              ) : (
                <img src={`data:${media.mimeType};base64,${media.data}`} className="w-full h-full object-contain" alt="Preview" />
              )}
              
              <div className="absolute inset-0 bg-[#212121]/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6">
                <button type="button" onClick={() => fileInputRef.current?.click()} className="bg-white text-[#212121] px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all">Update Media</button>
                <button type="button" onClick={() => setMedia(undefined)} className="bg-[#EB0A1E] text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all">Discard</button>
              </div>
            </div>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`w-full border-2 border-dashed border-slate-200 rounded-3xl p-12 bg-[#F7F7F7] hover:bg-white hover:border-[#EB0A1E] transition-all cursor-pointer flex flex-col items-center justify-center gap-4 group ${isUploading || isScanning ? 'pointer-events-none' : ''}`}
            >
              {isUploading ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-[#EB0A1E]/20 border-t-[#EB0A1E] rounded-full animate-spin"></div>
                  <span className="text-[10px] font-black text-[#EB0A1E] uppercase tracking-widest">Uploading Technical Data</span>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm group-hover:text-[#EB0A1E] group-hover:scale-110 transition-all border border-slate-50">
                    <i className="fas fa-upload text-2xl"></i>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-black text-[#212121] uppercase tracking-tight">Auto-Analyze Check-Sheet</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-2">Upload image to auto-populate fields via AI</p>
                  </div>
                </>
              )}
            </div>
          )}
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*,video/mp4" className="hidden" />
        </div>
      </div>

      <div className="pt-10 flex flex-col sm:flex-row gap-6">
        <button 
          type="submit"
          className="flex-[2] bg-[#EB0A1E] text-white font-black py-5 px-10 rounded-2xl hover:bg-[#D90919] shadow-2xl shadow-red-600/20 transition-all active:scale-95 flex items-center justify-center gap-4 uppercase tracking-widest text-sm"
        >
          <i className="fas fa-file-check"></i>
          Commit Record to TMS
        </button>
        <button 
          type="button"
          onClick={onCancel}
          className="flex-1 bg-slate-100 text-[#212121] font-black py-5 px-8 rounded-2xl hover:bg-slate-200 transition-all uppercase tracking-widest text-sm"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default DefectForm;