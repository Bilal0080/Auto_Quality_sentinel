import React, { useState } from 'react';
import { DefectRecord, AIInsight } from '../types';
import { analyzeDefects } from '../services/geminiService';

interface AIInsightsPanelProps {
  records: DefectRecord[];
}

const AIInsightsPanel: React.FC<AIInsightsPanelProps> = ({ records }) => {
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'audit' | 'forecast'>('audit');
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const result = await analyzeDefects(records);
      setInsight(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyReport = () => {
    if (!insight) return;
    const reportText = `TOYOTA QUALITY SENTINEL REPORT\nDate: ${new Date().toLocaleString()}\n\nSUMMARY:\n${insight.summary}\n\nCRITICAL ISSUES:\n${insight.criticalIssues.map(i => `• ${i}`).join('\n')}\n\nRECOMMENDATIONS:\n${insight.recommendations.map(r => `• [${r.impact}] ${r.text}`).join('\n')}`;
    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'High': return 'bg-rose-500 text-white';
      case 'Medium': return 'bg-amber-500 text-white';
      case 'Low': return 'bg-blue-500 text-white';
      default: return 'bg-slate-500 text-white';
    }
  };

  return (
    <div className="bg-[#1A1A1A] rounded-[40px] shadow-2xl p-8 text-white h-full flex flex-col overflow-y-auto max-h-[90vh] no-scrollbar border border-white/5">
      <div className="flex items-center justify-between mb-8 sticky top-0 bg-[#1A1A1A] py-2 z-10 border-b border-white/5">
        <div className="flex flex-col">
          <h3 className="text-lg font-black tracking-widest uppercase flex items-center gap-3">
            <i className="fas fa-radar text-[#EB0A1E] animate-pulse"></i>
            SENTINEL PREDICT
          </h3>
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">Real-time Risk Forecasting</span>
        </div>
        <div className="flex bg-[#2A2A2A] rounded-xl p-1 gap-1">
          <button 
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-tighter transition-all ${activeTab === 'audit' ? 'bg-[#EB0A1E] text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
          >
            Audit
          </button>
          <button 
            onClick={() => setActiveTab('forecast')}
            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-tighter transition-all ${activeTab === 'forecast' ? 'bg-[#EB0A1E] text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
          >
            Forecast
          </button>
        </div>
      </div>

      {!insight && !loading ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 py-10">
          <div className="w-20 h-20 bg-[#2A2A2A] rounded-3xl flex items-center justify-center text-[#EB0A1E] shadow-inner border border-white/5">
            <i className="fas fa-crystal-ball text-3xl"></i>
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium max-w-xs mx-auto leading-relaxed">
              Enable the <span className="text-white font-black">Predictive Engine</span> to calculate failure probabilities for the next production run.
            </p>
          </div>
          <button 
            onClick={handleAnalyze}
            disabled={records.length === 0}
            className={`w-full py-5 rounded-2xl font-black transition-all flex items-center justify-center gap-4 uppercase tracking-widest text-xs ${
              records.length === 0 
              ? 'bg-[#2A2A2A] text-slate-600 cursor-not-allowed' 
              : 'bg-[#EB0A1E] hover:bg-[#D90919] active:scale-95 shadow-xl shadow-red-900/20'
            }`}
          >
            <i className="fas fa-bolt"></i>
            Activate Forecast
          </button>
        </div>
      ) : loading ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-6 py-20">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-white/5 border-t-[#EB0A1E] rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <i className="fas fa-satellite-dish text-xs text-[#EB0A1E] animate-bounce"></i>
            </div>
          </div>
          <div className="text-center">
            <p className="text-white font-black uppercase tracking-widest text-xs">Simulating Run Drift</p>
            <p className="text-slate-500 text-[10px] uppercase tracking-widest mt-2 font-bold">Predicting Next 10 Units...</p>
          </div>
        </div>
      ) : insight ? (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-10">
          
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Executive Summary</h4>
            <button 
              onClick={copyReport}
              className="text-[10px] font-black text-[#EB0A1E] uppercase hover:underline flex items-center gap-2"
            >
              <i className={`fas ${copied ? 'fa-check' : 'fa-copy'}`}></i>
              {copied ? 'Copied' : 'Copy Report'}
            </button>
          </div>

          {activeTab === 'audit' ? (
            <>
              <div className="bg-[#2A2A2A] p-6 rounded-3xl border border-white/10 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-16 h-16 bg-[#EB0A1E]/5 -rotate-45 translate-x-8 -translate-y-8"></div>
                <p className="text-sm leading-relaxed text-slate-300 italic font-medium relative z-10">
                  "{insight.summary}"
                </p>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-3">
                  <div className="w-2 h-4 bg-[#EB0A1E] rounded-sm"></div>
                  Critical Integrity Alerts
                </h4>
                <div className="space-y-3">
                  {insight.criticalIssues.map((issue, idx) => (
                    <div key={idx} className="flex gap-4 text-sm text-slate-200 bg-[#EB0A1E]/10 p-5 rounded-2xl border border-[#EB0A1E]/20">
                      <i className="fas fa-sensor-triangle-exclamation text-[#EB0A1E] mt-1"></i>
                      <span className="font-semibold leading-relaxed">{issue}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-3">
                  <div className="w-2 h-4 bg-emerald-500 rounded-sm"></div>
                  Kaizen Recommendations
                </h4>
                <div className="space-y-3">
                  {insight.recommendations.map((rec, idx) => (
                    <div key={idx} className="bg-[#1F2937]/30 p-5 rounded-2xl border border-white/5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                           <i className="fas fa-screwdriver-wrench text-emerald-500 text-xs"></i>
                           <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">TPS Action Plan</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter ${getImpactColor(rec.impact)}`}>
                          {rec.impact} Impact
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-200 leading-relaxed">
                        {rec.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-3">
                  <div className="w-2 h-4 bg-slate-300 rounded-sm"></div>
                  Historical Hotspots
                </h4>
                <div className="space-y-4">
                  {insight.defectHotspots && insight.defectHotspots.slice(0, 3).map((hotspot, idx) => (
                    <div key={idx} className="bg-[#2A2A2A] p-5 rounded-3xl border border-white/5 hover:border-[#EB0A1E]/30 transition-all group">
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-[#EB0A1E] font-black text-[11px] uppercase tracking-tight">{hotspot.defectType}</span>
                        <span className="text-[9px] bg-black/40 px-2 py-1 rounded text-slate-400 font-black">{hotspot.frequency} UNITS</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {hotspot.bodyNumbers.map(bn => (
                          <span key={bn} className="text-[9px] bg-white/5 text-slate-300 px-2 py-1 rounded border border-white/5 font-bold">
                            {bn}
                          </span>
                        ))}
                      </div>
                      <p className="text-[12px] text-slate-400 leading-relaxed font-medium">
                        {hotspot.insight}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-8">
               <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-3">
                  <div className="w-2 h-4 bg-[#EB0A1E] rounded-sm"></div>
                  Variant Risk Gauge
                </h4>
                <div className="space-y-5">
                  {insight.riskForecast.map((risk, idx) => (
                    <div key={idx} className="bg-[#2A2A2A] p-6 rounded-3xl border border-white/5 border-l-4 border-l-[#EB0A1E]">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="text-[10px] font-black text-slate-500 uppercase block mb-1">Impacted Model</span>
                          <span className="text-lg font-black text-white">{risk.variant}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-black text-slate-500 uppercase block mb-1">Probability</span>
                          <span className={`text-xl font-black ${risk.probability > 70 ? 'text-[#EB0A1E]' : 'text-amber-400'}`}>{risk.probability}%</span>
                        </div>
                      </div>
                      
                      <div className="h-1.5 w-full bg-white/5 rounded-full mb-6 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ${risk.probability > 70 ? 'bg-[#EB0A1E]' : 'bg-amber-400'}`}
                          style={{ width: `${risk.probability}%` }}
                        ></div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex gap-3">
                          <div className="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                            <i className="fas fa-magnifying-glass-chart text-[10px] text-[#EB0A1E]"></i>
                          </div>
                          <div>
                            <span className="text-[9px] font-black text-slate-500 uppercase block mb-1">Predicted Issue</span>
                            <p className="text-xs font-bold text-slate-200">{risk.predictedDefect}</p>
                          </div>
                        </div>
                        
                        <div className="bg-black/20 p-4 rounded-xl space-y-3">
                          <p className="text-[11px] text-slate-400 leading-relaxed italic">
                            {risk.reasoning}
                          </p>
                          <div className="pt-3 border-t border-white/5">
                             <div className="flex items-center gap-2 mb-2">
                               <i className="fas fa-shield-check text-[10px] text-emerald-500"></i>
                               <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Recommended Mitigation</span>
                             </div>
                             <p className="text-[11px] text-white font-medium leading-relaxed">
                               {risk.mitigation}
                             </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <button 
            onClick={handleAnalyze}
            className="w-full py-4 mt-6 border border-white/5 rounded-2xl text-[10px] font-black text-slate-500 hover:text-white hover:bg-[#2A2A2A] transition-all uppercase tracking-widest flex items-center justify-center gap-3"
          >
            <i className="fas fa-arrows-rotate"></i>
            Refresh Deep Analysis
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default AIInsightsPanel;