import React, { useState, useEffect, useMemo } from 'react';
import { Variant, DefectType, DefectRecord } from './types';
import Dashboard from './components/Dashboard';
import DefectForm from './components/DefectForm';
import DefectList from './components/DefectList';
import Header from './components/Header';
import AIInsightsPanel from './components/AIInsightsPanel';

const App: React.FC = () => {
  const [records, setRecords] = useState<DefectRecord[]>(() => {
    const saved = localStorage.getItem('defect_records');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeTab, setActiveTab] = useState<'dashboard' | 'logs' | 'new'>('dashboard');

  useEffect(() => {
    localStorage.setItem('defect_records', JSON.stringify(records));
  }, [records]);

  const addRecord = (record: Omit<DefectRecord, 'id' | 'timestamp'>) => {
    const newRecord: DefectRecord = {
      ...record,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    setRecords(prev => [newRecord, ...prev]);
    setActiveTab('logs');
  };

  const deleteRecord = (id: string) => {
    setRecords(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#FAFAFA]">
      {/* Sidebar - Toyota Graphite Theme */}
      <nav className="w-full md:w-72 bg-[#1A1A1A] text-white flex flex-col md:fixed md:h-screen border-r border-white/5">
        <div className="p-8 flex items-center gap-4">
          <div className="bg-[#EB0A1E] w-10 h-10 rounded flex items-center justify-center shadow-lg shadow-red-900/20">
            <i className="fas fa-car-side text-white text-xl"></i>
          </div>
          <div className="flex flex-col">
            <span className="font-black text-lg tracking-tighter leading-none">TOYOTA</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Quality Sentinel</span>
          </div>
        </div>
        
        <div className="flex-1 p-4 space-y-1">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-lg transition-all ${activeTab === 'dashboard' ? 'bg-[#EB0A1E] text-white font-bold shadow-xl shadow-red-600/10' : 'text-slate-400 hover:bg-white/5'}`}
          >
            <i className={`fas fa-chart-line ${activeTab === 'dashboard' ? 'text-white' : 'text-slate-500'}`}></i>
            <span>Dashboard</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('logs')}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-lg transition-all ${activeTab === 'logs' ? 'bg-[#EB0A1E] text-white font-bold shadow-xl shadow-red-600/10' : 'text-slate-400 hover:bg-white/5'}`}
          >
            <i className={`fas fa-clipboard-list ${activeTab === 'logs' ? 'text-white' : 'text-slate-500'}`}></i>
            <span>QC History</span>
          </button>

          <button 
            onClick={() => setActiveTab('new')}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-lg transition-all ${activeTab === 'new' ? 'bg-[#EB0A1E] text-white font-bold shadow-xl shadow-red-600/10' : 'text-slate-400 hover:bg-white/5'}`}
          >
            <i className={`fas fa-wand-magic-sparkles ${activeTab === 'new' ? 'text-white' : 'text-slate-500'}`}></i>
            <span>AI Smart Entry</span>
          </button>
        </div>

        <div className="p-6">
          <div className="bg-[#2A2A2A] rounded-xl p-5 border border-white/5">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Unit Defects</p>
            <p className="text-3xl font-black text-white">{records.length}</p>
            <div className="w-full bg-white/10 h-1.5 rounded-full mt-3 overflow-hidden">
               <div className="bg-[#EB0A1E] h-full" style={{ width: `${Math.min(100, (records.length/50)*100)}%` }}></div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-72 p-6 md:p-10">
        <Header activeTab={activeTab} />
        
        <div className="max-w-[1400px] mx-auto mt-10">
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-10">
              <div className="xl:col-span-3">
                <Dashboard records={records} />
              </div>
              <div className="xl:col-span-1">
                <AIInsightsPanel records={records} />
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <DefectList records={records} onDelete={deleteRecord} />
            </div>
          )}

          {activeTab === 'new' && (
            <div className="flex justify-center">
              <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 p-10">
                <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-100">
                   <div className="w-12 h-12 bg-[#EB0A1E] rounded-2xl flex items-center justify-center text-white shadow-xl">
                      <i className="fas fa-wand-magic-sparkles text-xl"></i>
                   </div>
                   <div>
                      <h2 className="text-2xl font-black text-[#212121] tracking-tight">AI Smart Entry</h2>
                      <p className="text-sm text-slate-500 font-medium">Auto-scan check-sheets or car parts for instant logging</p>
                   </div>
                </div>
                <DefectForm onSubmit={addRecord} onCancel={() => setActiveTab('dashboard')} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
