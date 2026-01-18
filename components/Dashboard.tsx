
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { DefectRecord, Variant, DefectType, DefectSeverity, getDefectSeverity } from '../types';

interface DashboardProps {
  records: DefectRecord[];
}

const Dashboard: React.FC<DashboardProps> = ({ records }) => {
  const severityColors: Record<DefectSeverity, string> = {
    [DefectSeverity.CRITICAL]: '#EB0A1E', // Toyota Official Red
    [DefectSeverity.MAJOR]: '#333333',    // Toyota Gray
    [DefectSeverity.MINOR]: '#999999'     // Toyota Silver
  };

  const today = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return start.getTime();
  }, []);

  const todayRecords = useMemo(() => {
    return records.filter(r => r.timestamp >= today);
  }, [records, today]);

  // Aggregate data for the Hotspot Matrix
  const hotspotMatrix = useMemo(() => {
    const matrix: Record<string, Record<string, { count: number; bodies: string[] }>> = {};
    const variants = Object.values(Variant);
    
    const typeCounts = records.reduce((acc, curr) => {
      acc[curr.defectType] = (acc[curr.defectType] || 0) + curr.quantity;
      return acc;
    }, {} as Record<string, number>);
    
    const topTypes = (Object.entries(typeCounts) as [string, number][])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name]) => name);

    topTypes.forEach(type => {
      matrix[type] = {};
      variants.forEach(variant => {
        matrix[type][variant] = { count: 0, bodies: [] };
      });
    });

    records.forEach(r => {
      if (matrix[r.defectType] && matrix[r.defectType][r.variant]) {
        matrix[r.defectType][r.variant].count += r.quantity;
        if (!matrix[r.defectType][r.variant].bodies.includes(r.bodyNo)) {
          matrix[r.defectType][r.variant].bodies.push(r.bodyNo);
        }
      }
    });

    return { matrix, topTypes, variants };
  }, [records]);

  const dailyStats = useMemo(() => {
    if (todayRecords.length === 0) return null;
    
    const counts = todayRecords.reduce((acc, curr) => {
      acc[curr.defectType] = (acc[curr.defectType] || 0) + curr.quantity;
      return acc;
    }, {} as Record<string, number>);

    const sorted = Object.entries(counts)
      .map(([name, count]) => ({
        name: name as DefectType,
        count: count as number,
        severity: getDefectSeverity(name as DefectType)
      }))
      .sort((a, b) => b.count - a.count);

    const top = sorted[0];
    
    const relevantRecords = todayRecords.filter(r => r.defectType === top.name);
    const variantCounts = relevantRecords.reduce((acc, curr) => {
      acc[curr.variant] = (acc[curr.variant] || 0) + curr.quantity;
      return acc;
    }, {} as Record<string, number>);
    
    const topVariant = (Object.entries(variantCounts) as [string, number][]).sort((a, b) => b[1] - a[1])[0][0];
    const topBody = relevantRecords.sort((a, b) => b.timestamp - a.timestamp)[0].bodyNo;

    return {
      top,
      allToday: sorted,
      topVariant,
      topBody,
      totalToday: todayRecords.reduce((a, b) => a + b.quantity, 0)
    };
  }, [todayRecords]);

  const severityData = useMemo(() => {
    const counts = records.reduce((acc, curr) => {
      const severity = getDefectSeverity(curr.defectType);
      acc[severity] = (acc[severity] || 0) + curr.quantity;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts).map(([name, value]) => ({ 
      name, 
      value,
      fill: severityColors[name as DefectSeverity]
    }));
  }, [records, severityColors]);

  const variantSeverityData = useMemo(() => {
    const map = new Map<string, any>();
    Object.values(Variant).forEach(v => {
        map.set(v, { 
            name: v, 
            [DefectSeverity.CRITICAL]: 0, 
            [DefectSeverity.MAJOR]: 0, 
            [DefectSeverity.MINOR]: 0,
            total: 0
        });
    });

    records.forEach(curr => {
      const severity = getDefectSeverity(curr.defectType);
      const item = map.get(curr.variant);
      if (item) {
        item[severity] += curr.quantity;
        item.total += curr.quantity;
      }
    });

    return Array.from(map.values()).filter(v => v.total > 0);
  }, [records]);

  // NEW: Defect Pareto Data (Ordered by frequency)
  const paretoData = useMemo(() => {
    const counts = records.reduce((acc, curr) => {
      acc[curr.defectType] = (acc[curr.defectType] || 0) + curr.quantity;
      return acc;
    }, {} as Record<string, number>);

    return (Object.entries(counts) as [DefectType, number][])
      .map(([name, value]) => ({
        name,
        value,
        severity: getDefectSeverity(name),
        fill: severityColors[getDefectSeverity(name)]
      }))
      .sort((a, b) => b.value - a.value);
  }, [records, severityColors]);

  const qualityScore = useMemo(() => {
    if (records.length === 0) return 100;
    const totalQty = records.reduce((a, b) => a + b.quantity, 0);
    const weightedSum = records.reduce((acc, curr) => {
      const severity = getDefectSeverity(curr.defectType);
      const weight = severity === DefectSeverity.CRITICAL ? 10 : severity === DefectSeverity.MAJOR ? 3 : 1;
      return acc + (curr.quantity * weight);
    }, 0);
    
    return Math.max(0, Math.round(100 - (weightedSum / Math.sqrt(totalQty + 1))));
  }, [records]);

  if (records.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 shadow-xl">
        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8 border border-slate-100">
          <i className="fas fa-microchip text-4xl text-slate-200"></i>
        </div>
        <h3 className="text-2xl font-black text-slate-800 mb-4">Initialize Quality Monitoring</h3>
        <p className="text-slate-500 max-w-sm mx-auto font-medium">Record production units to activate real-time defect analysis and TPS compliance metrics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* TODAY'S TOP DEFECT CARD */}
      {dailyStats ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className={`lg:col-span-2 relative overflow-hidden rounded-[40px] p-10 shadow-2xl transition-all border border-slate-100 ${
            dailyStats.top.severity === DefectSeverity.CRITICAL 
            ? 'bg-[#EB0A1E] text-white' 
            : 'bg-white border-l-[16px] border-[#EB0A1E] text-[#212121]'
          }`}>
            <div className="absolute -top-10 -right-10 opacity-10 pointer-events-none">
              <i className="fas fa-triangle-exclamation text-[240px]"></i>
            </div>
            
            <div className="relative z-10">
              <div className="flex flex-wrap items-center gap-4 mb-8">
                <div className={`px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest border-2 ${
                  dailyStats.top.severity === DefectSeverity.CRITICAL ? 'bg-white text-[#EB0A1E] border-white' : 'bg-[#EB0A1E] text-white border-[#EB0A1E]'
                }`}>
                  {dailyStats.top.severity} ALERT
                </div>
                <div className="bg-black/10 px-3 py-1.5 rounded-full flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                   <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Line Analysis Active</span>
                </div>
              </div>
              
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
                <div className="flex-1">
                  <h2 className={`text-5xl font-black tracking-tighter leading-none mb-6 ${dailyStats.top.severity === DefectSeverity.CRITICAL ? 'text-white' : 'text-[#212121]'}`}>
                    {dailyStats.top.name}
                  </h2>
                  <div className="flex flex-wrap gap-4">
                    <div className={`p-4 rounded-2xl flex flex-col gap-1 border ${dailyStats.top.severity === DefectSeverity.CRITICAL ? 'bg-white/10 border-white/20' : 'bg-slate-50 border-slate-100'}`}>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${dailyStats.top.severity === DefectSeverity.CRITICAL ? 'text-white/60' : 'text-slate-400'}`}>Model Range</span>
                      <span className="text-sm font-black uppercase">{dailyStats.topVariant}</span>
                    </div>
                    <div className={`p-4 rounded-2xl flex flex-col gap-1 border ${dailyStats.top.severity === DefectSeverity.CRITICAL ? 'bg-white/10 border-white/20' : 'bg-slate-50 border-slate-100'}`}>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${dailyStats.top.severity === DefectSeverity.CRITICAL ? 'text-white/60' : 'text-slate-400'}`}>Latest Body</span>
                      <span className="text-sm font-black uppercase">{dailyStats.topBody}</span>
                    </div>
                  </div>
                </div>
                
                <div className={`flex flex-col items-end border-t md:border-t-0 md:border-l pt-8 md:pt-0 md:pl-10 ${dailyStats.top.severity === DefectSeverity.CRITICAL ? 'border-white/20' : 'border-slate-100'}`}>
                  <p className={`text-[11px] font-black uppercase tracking-widest mb-2 ${dailyStats.top.severity === DefectSeverity.CRITICAL ? 'text-white/60' : 'text-slate-400'}`}>Occurrence Count</p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-7xl font-black leading-none tracking-tighter">{dailyStats.top.count}</p>
                    <span className="text-sm font-black uppercase opacity-60">Units</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[40px] p-10 shadow-xl border border-slate-100 flex flex-col justify-between">
            <div>
               <div className="flex items-center justify-between mb-8">
                 <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Shift Pareto</h3>
                 <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <i className="fas fa-radar text-[9px] animate-ping"></i>
                    <span className="text-[9px] font-black uppercase">Monitoring</span>
                 </div>
               </div>
               <div className="space-y-6">
                 {dailyStats.allToday.slice(0, 3).map((item, idx) => (
                   <div key={idx}>
                     <div className="flex justify-between items-center mb-2">
                       <span className="text-[11px] font-black text-slate-800 uppercase truncate pr-4">{item.name}</span>
                       <span className="text-xs font-black text-[#EB0A1E]">{item.count}</span>
                     </div>
                     <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-[#EB0A1E] rounded-full" 
                         style={{ width: `${(item.count / dailyStats.top.count) * 100}%` }}
                       ></div>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
            <div className="pt-8 border-t border-slate-50 flex items-center justify-between">
               <span className="text-[10px] font-black text-slate-400 uppercase">System Time</span>
               <span className="text-[11px] font-black text-slate-900">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        </div>
      ) : null}

      {/* QUALITY HOTSPOT INTELLIGENCE MAP */}
      <div className="bg-[#1A1A1A] rounded-[40px] p-10 shadow-2xl border border-white/5 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h3 className="text-xl font-black text-white flex items-center gap-4">
              <i className="fas fa-th text-[#EB0A1E]"></i>
              Quality Hotspot Matrix
            </h3>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mt-2">Correlation Analysis: Defect Types vs Vehicle Variants</p>
          </div>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <div className="min-w-[800px]">
            <div className="grid grid-cols-[240px_repeat(7,1fr)] gap-2 mb-2">
              <div className="h-10"></div>
              {hotspotMatrix.variants.map(v => (
                <div key={v} className="text-center h-10 flex items-center justify-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter whitespace-nowrap">{v}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              {hotspotMatrix.topTypes.map(type => (
                <div key={type} className="grid grid-cols-[240px_repeat(7,1fr)] gap-2 group">
                  <div className="bg-white/5 px-4 py-3 rounded-xl flex items-center border border-white/5 group-hover:border-white/20 transition-all">
                    <span className="text-[10px] font-black text-slate-300 uppercase truncate leading-none">{type}</span>
                  </div>
                  {hotspotMatrix.variants.map(variant => {
                    const data = hotspotMatrix.matrix[type][variant];
                    const maxCount = Math.max(...(Object.values(hotspotMatrix.matrix[type]) as { count: number }[]).map(m => m.count));
                    const intensity = data.count === 0 ? 0 : Math.max(0.1, data.count / maxCount);
                    
                    return (
                      <div 
                        key={`${type}-${variant}`}
                        className="relative h-12 rounded-xl transition-all border border-white/5 overflow-hidden group/cell cursor-help"
                        style={{ 
                          backgroundColor: data.count > 0 ? `rgba(235, 10, 30, ${intensity})` : 'rgba(255,255,255,0.02)',
                        }}
                      >
                        {data.count > 0 && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className={`text-xs font-black ${intensity > 0.6 ? 'text-white' : 'text-red-400'}`}>
                              {data.count}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 hover:shadow-lg transition-all">
          <div className="flex items-center gap-4 mb-6">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${qualityScore > 80 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
              <i className="fas fa-bullseye text-xl"></i>
            </div>
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Quality Performance</span>
          </div>
          <div className="flex items-end gap-3">
            <p className="text-5xl font-black text-[#212121] tracking-tighter">{qualityScore}%</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 hover:shadow-lg transition-all relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-2 h-full bg-[#EB0A1E]/10"></div>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-[#EB0A1E]/10 text-[#EB0A1E] rounded-2xl flex items-center justify-center">
              <i className="fas fa-biohazard text-xl"></i>
            </div>
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Critical Violations</span>
          </div>
          <p className="text-5xl font-black text-[#212121] tracking-tighter">
            {records.filter(r => getDefectSeverity(r.defectType) === DefectSeverity.CRITICAL).length}
          </p>
        </div>

        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 hover:shadow-lg transition-all">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center">
              <i className="fas fa-boxes-stacked text-xl"></i>
            </div>
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Global Unit Count</span>
          </div>
          <p className="text-5xl font-black text-[#212121] tracking-tighter">{records.reduce((a, b) => a + b.quantity, 0)}</p>
        </div>
      </div>

      {/* NEW: DEFECT PARETO ANALYSIS (Ordered Frequency Chart) */}
      <div className="bg-white p-10 rounded-[40px] shadow-xl border border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h3 className="text-xl font-black text-[#212121] flex items-center gap-4">
              <i className="fas fa-chart-bar text-[#EB0A1E]"></i>
              Defect Frequency Analysis (Pareto)
            </h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Distribution by occurrence count and severity coding</p>
          </div>
          <div className="flex items-center gap-6">
            {Object.entries(severityColors).map(([sev, color]) => (
              <div key={sev} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: color }}></div>
                <span className="text-[9px] font-black text-slate-400 uppercase">{sev}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="h-[500px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={paretoData} 
              layout="vertical"
              margin={{ left: 160, right: 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
              <XAxis type="number" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} fontWeight="bold" />
              <YAxis 
                type="category" 
                dataKey="name" 
                stroke="#212121" 
                fontSize={10} 
                axisLine={false} 
                tickLine={false} 
                fontWeight="bold"
                width={150}
              />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)' }}
                formatter={(value: number, name: string, props: any) => [value, `Occurrence: ${props.payload.severity}`]}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                {paretoData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white p-10 rounded-[40px] shadow-xl border border-slate-100">
          <h3 className="text-xl font-black text-[#212121] mb-10 flex items-center gap-4">
            <i className="fas fa-chart-pie text-[#EB0A1E]"></i>
            Severity Profile
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={90}
                  outerRadius={120}
                  paddingAngle={10}
                  dataKey="value"
                  stroke="none"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', paddingTop: '30px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[40px] shadow-xl border border-slate-100">
          <h3 className="text-xl font-black text-[#212121] mb-10 flex items-center gap-4">
            <i className="fas fa-layer-group text-[#EB0A1E]"></i>
            Defects by Vehicle Series
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={variantSeverityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} fontWeight="bold" />
                <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#fcfcfc' }}
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)' }}
                />
                <Legend iconType="rect" wrapperStyle={{ fontSize: '10px', fontWeight: '900', paddingTop: '30px', textTransform: 'uppercase' }} />
                <Bar dataKey={DefectSeverity.CRITICAL} stackId="a" fill={severityColors[DefectSeverity.CRITICAL]} radius={[0, 0, 0, 0]} />
                <Bar dataKey={DefectSeverity.MAJOR} stackId="a" fill={severityColors[DefectSeverity.MAJOR]} radius={[0, 0, 0, 0]} />
                <Bar dataKey={DefectSeverity.MINOR} stackId="a" fill={severityColors[DefectSeverity.MINOR]} radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
