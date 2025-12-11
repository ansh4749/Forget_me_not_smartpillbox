import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { AdherenceStats, LogEntry, Medication } from '../types';
import { AlertTriangle, Activity, CheckCircle2, TrendingUp, RefreshCw } from 'lucide-react';
import { generateHealthInsight } from '../services/geminiService';

interface DashboardProps {
  stats: AdherenceStats;
  logs: LogEntry[];
  medications: Medication[];
}

const Dashboard: React.FC<DashboardProps> = ({ stats, logs, medications }) => {
  const [insight, setInsight] = useState<string>("Analyzing patient data...");
  const [loadingInsight, setLoadingInsight] = useState(false);

  useEffect(() => {
    // Debounce insight generation or run only on mount/stat change significantly
    let isMounted = true;
    
    const fetchInsight = async () => {
      if (stats.total === 0) {
        setInsight("No medication data available yet.");
        return;
      }
      setLoadingInsight(true);
      const text = await generateHealthInsight(stats, logs);
      if (isMounted) {
        setInsight(text);
        setLoadingInsight(false);
      }
    };

    fetchInsight();
    return () => { isMounted = false; };
  }, [stats.taken, stats.missed, stats.total]); // Only regen if core stats change

  const data = [
    { name: 'Taken', value: stats.taken, color: '#22c55e' },
    { name: 'Missed', value: stats.missed, color: '#ef4444' },
    { name: 'Pending', value: stats.total - (stats.taken + stats.missed + stats.skipped), color: '#94a3b8' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Stats Cards */}
      <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
            <Activity size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Adherence Score</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.score.toFixed(0)}%</h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-green-100 text-green-600 rounded-full">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Doses Taken</p>
            <h3 className="text-2xl font-bold text-slate-800">{stats.taken} <span className="text-sm font-normal text-slate-400">/ {stats.total}</span></h3>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 bg-red-100 text-red-600 rounded-full">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Alerts Sent</p>
            <h3 className="text-2xl font-bold text-slate-800">{logs.filter(l => l.type === 'ALERT').length}</h3>
          </div>
        </div>
      </div>

      {/* Main Chart Section */}
      <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Daily Overview</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Insights & Recent Activity */}
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex items-center gap-2 mb-3">
             <TrendingUp size={20} />
             <h3 className="font-semibold">AI Health Insight</h3>
          </div>
          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm min-h-[100px] flex items-center">
             {loadingInsight ? (
               <div className="flex items-center gap-2">
                 <RefreshCw className="animate-spin h-4 w-4" /> Generating analysis...
               </div>
             ) : (
               <p className="text-sm leading-relaxed text-indigo-50">{insight}</p>
             )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-[300px] overflow-hidden flex flex-col">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Logs</h3>
          <div className="overflow-y-auto space-y-3 flex-1 pr-2">
            {logs.length === 0 && <p className="text-slate-400 text-sm text-center mt-10">No activity yet.</p>}
            {logs.map((log) => (
              <div key={log.id} className="flex gap-3 items-start border-b border-slate-50 pb-2 last:border-0">
                 <span className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${
                   log.type === 'ALERT' ? 'bg-red-500' : 
                   log.type === 'SUCCESS' ? 'bg-green-500' : 'bg-blue-400'
                 }`} />
                 <div>
                   <p className="text-xs text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</p>
                   <p className="text-sm text-slate-700">{log.message}</p>
                 </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;