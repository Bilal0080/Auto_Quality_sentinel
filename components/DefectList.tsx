
import React, { useState, useEffect, useMemo } from 'react';
import { DefectRecord, DefectSeverity, getDefectSeverity } from '../types';

interface DefectListProps {
  records: DefectRecord[];
  onDelete: (id: string) => void;
}

type SortField = 'timestamp' | 'severity' | 'quantity';
type SortOrder = 'asc' | 'desc';

const DefectList: React.FC<DefectListProps> = ({ records, onDelete }) => {
  const [filter, setFilter] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<DefectRecord | null>(null);
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Severity weights for sorting
  const severityWeight = (s: DefectSeverity) => {
    switch (s) {
      case DefectSeverity.CRITICAL: return 3;
      case DefectSeverity.MAJOR: return 2;
      case DefectSeverity.MINOR: return 1;
      default: return 0;
    }
  };

  // Close modal on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedRecord(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const sortedAndFilteredRecords = useMemo(() => {
    let result = records.filter(r => 
      r.bodyNo.toLowerCase().includes(filter.toLowerCase()) ||
      r.variant.toLowerCase().includes(filter.toLowerCase()) ||
      r.defectType.toLowerCase().includes(filter.toLowerCase()) ||
      (r.details && r.details.toLowerCase().includes(filter.toLowerCase()))
    );

    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'timestamp') {
        comparison = a.timestamp - b.timestamp;
      } else if (sortField === 'severity') {
        comparison = severityWeight(getDefectSeverity(a.defectType)) - severityWeight(getDefectSeverity(b.defectType));
      } else if (sortField === 'quantity') {
        comparison = a.quantity - b.quantity;
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [records, filter, sortField, sortOrder]);

  const getSeverityStyles = (severity: DefectSeverity) => {
    switch (severity) {
      case DefectSeverity.CRITICAL: return 'bg-rose-100 text-rose-700 border-rose-200';
      case DefectSeverity.MAJOR: return 'bg-amber-100 text-amber-700 border-amber-200';
      case DefectSeverity.MINOR: return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="flex flex-col h-full relative">
      <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
          <input 
            type="text"
            placeholder="Search Body No, Details, or Defect..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
           {/* Sorting Controls */}
           <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 overflow-hidden">
              <button 
                onClick={() => handleSort('timestamp')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all flex items-center gap-2 ${sortField === 'timestamp' ? 'bg-[#EB0A1E] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                Time
                {sortField === 'timestamp' && <i className={`fas fa-sort-${sortOrder === 'desc' ? 'down' : 'up'}`}></i>}
              </button>
              <button 
                onClick={() => handleSort('severity')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all flex items-center gap-2 ${sortField === 'severity' ? 'bg-[#EB0A1E] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                Severity
                {sortField === 'severity' && <i className={`fas fa-sort-${sortOrder === 'desc' ? 'down' : 'up'}`}></i>}
              </button>
              <button 
                onClick={() => handleSort('quantity')}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all flex items-center gap-2 ${sortField === 'quantity' ? 'bg-[#EB0A1E] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                Qty
                {sortField === 'quantity' && <i className={`fas fa-sort-${sortOrder === 'desc' ? 'down' : 'up'}`}></i>}
              </button>
           </div>

           <div className="h-8 w-px bg-slate-200 hidden md:block"></div>

           <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-2">
                {sortedAndFilteredRecords.length} Units
              </span>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-100 transition-all font-semibold text-sm">
                <i className="fas fa-download"></i>
                Export
              </button>
           </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 uppercase text-[11px] font-bold tracking-wider">
            <tr>
              <th className="px-6 py-4 cursor-pointer hover:text-[#EB0A1E] transition-colors" onClick={() => handleSort('timestamp')}>
                Timestamp {sortField === 'timestamp' && <i className={`fas fa-caret-${sortOrder === 'desc' ? 'down' : 'up'} ml-1`}></i>}
              </th>
              <th className="px-6 py-4">Variant</th>
              <th className="px-6 py-4">Body No.</th>
              <th className="px-6 py-4">Defect Type</th>
              <th className="px-6 py-4 cursor-pointer hover:text-[#EB0A1E] transition-colors" onClick={() => handleSort('severity')}>
                Severity {sortField === 'severity' && <i className={`fas fa-caret-${sortOrder === 'desc' ? 'down' : 'up'} ml-1`}></i>}
              </th>
              <th className="px-6 py-4 text-center cursor-pointer hover:text-[#EB0A1E] transition-colors" onClick={() => handleSort('quantity')}>
                Qty {sortField === 'quantity' && <i className={`fas fa-caret-${sortOrder === 'desc' ? 'down' : 'up'} ml-1`}></i>}
              </th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedAndFilteredRecords.map((record) => {
              const severity = getDefectSeverity(record.defectType);
              return (
                <tr key={record.id} className="hover:bg-blue-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-slate-900 font-bold text-xs">
                        {new Date(record.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                      <span className="text-slate-400 text-[10px]">
                        {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-[10px] font-bold whitespace-nowrap uppercase tracking-wider">
                      {record.variant}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-black text-slate-900 tracking-tight">{record.bodyNo}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-slate-700 font-semibold text-sm truncate max-w-[200px]">{record.defectType}</span>
                      <div className="flex items-center gap-3 mt-1.5">
                        {record.details && (
                          <div className="group/details relative">
                            <i className="fas fa-comment-dots text-slate-300 hover:text-blue-600 cursor-help transition-colors text-xs"></i>
                            <div className="absolute left-0 bottom-full mb-2 hidden group-hover/details:block bg-slate-800 text-white text-[10px] p-2 rounded shadow-xl w-48 z-20 font-normal leading-relaxed">
                              {record.details}
                            </div>
                          </div>
                        )}
                        {record.media && (
                          <button 
                            onClick={() => setSelectedRecord(record)}
                            className="text-slate-300 hover:text-blue-600 transition-colors text-xs flex items-center gap-1"
                            title="View Media Evidence"
                          >
                            <i className={`fas ${record.media.mimeType.startsWith('video') ? 'fa-video' : 'fa-camera'}`}></i>
                            <span className="text-[10px] font-bold uppercase tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">Evidence</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter border ${getSeverityStyles(severity)}`}>
                      <i className={`fas ${severity === DefectSeverity.CRITICAL ? 'fa-circle-exclamation' : severity === DefectSeverity.MAJOR ? 'fa-triangle-exclamation' : 'fa-info-circle'}`}></i>
                      {severity}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-black">
                      {record.quantity}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onDelete(record.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              );
            })}
            {sortedAndFilteredRecords.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-20 text-center text-slate-400 italic">
                  No records matching the filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Media Modal */}
      {selectedRecord && selectedRecord.media && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="absolute inset-0" 
            onClick={() => setSelectedRecord(null)}
          ></div>
          
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getSeverityStyles(getDefectSeverity(selectedRecord.defectType))}`}>
                  <i className={`fas ${selectedRecord.media.mimeType.startsWith('video') ? 'fa-video' : 'fa-camera'}`}></i>
                </div>
                <div>
                  <h3 className="text-slate-900 font-bold leading-none">{selectedRecord.defectType}</h3>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">
                    {selectedRecord.variant} • Body {selectedRecord.bodyNo}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedRecord(null)}
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-all"
              >
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-2 bg-slate-50 flex items-center justify-center min-h-[300px] max-h-[70vh]">
              {selectedRecord.media.mimeType.startsWith('video') ? (
                <video 
                  src={`data:${selectedRecord.media.mimeType};base64,${selectedRecord.media.data}`} 
                  className="max-w-full max-h-[60vh] rounded-lg shadow-lg"
                  controls
                  autoPlay
                />
              ) : (
                <img 
                  src={`data:${selectedRecord.media.mimeType};base64,${selectedRecord.media.data}`} 
                  className="max-w-full max-h-[60vh] rounded-lg shadow-lg object-contain"
                  alt={`Defect evidence for ${selectedRecord.bodyNo}`}
                />
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-white border-t border-slate-100">
              <div className="flex items-start gap-3">
                <i className="fas fa-info-circle text-blue-500 mt-1"></i>
                <div>
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Inspection Details</span>
                  <p className="text-sm text-slate-700 mt-1 italic">
                    {selectedRecord.details || "No specific comments provided for this entry."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DefectList;
