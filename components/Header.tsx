import React from 'react';

interface HeaderProps {
  activeTab: string;
}

const Header: React.FC<HeaderProps> = ({ activeTab }) => {
  const getTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Assembly Performance';
      case 'logs': return 'Technical Quality Logs';
      case 'new': return 'Quality Entry Management';
      default: return 'Monitoring';
    }
  };

  const now = new Date();
  const dateString = now.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div>
        <h1 className="text-4xl font-black text-[#212121] tracking-tighter uppercase">{getTitle()}</h1>
        <div className="flex items-center gap-3 mt-1">
          <div className="w-8 h-1 bg-[#EB0A1E] rounded-full"></div>
          <p className="text-slate-400 font-bold uppercase text-[11px] tracking-widest">{dateString}</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3">
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-[11px] font-black text-[#212121] uppercase tracking-widest">TMS Network Active</span>
        </div>
        <button className="bg-white w-12 h-12 rounded-2xl shadow-sm border border-slate-100 text-[#212121] hover:bg-slate-50 transition-colors flex items-center justify-center relative">
          <i className="fas fa-bell"></i>
          <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-[#EB0A1E] rounded-full border-2 border-white"></span>
        </button>
      </div>
    </div>
  );
};

export default Header;