import React, { useState, useEffect } from 'react';
import { ViewState, Medication, MedicationStatus, LogEntry, AdherenceStats } from './types';
import Dashboard from './components/Dashboard';
import PillboxSimulator from './components/PillboxSimulator';
import MedicationManager from './components/MedicationManager';
import DoctorConsultant from './components/DoctorConsultant';
import { LayoutDashboard, CalendarClock, Activity, Settings, User, Stethoscope } from 'lucide-react';

const INITIAL_MEDS: Medication[] = [
  { id: '1', name: 'Metformin', dosage: '500mg', time: '08:00', compartmentId: 1, status: MedicationStatus.PENDING },
  { id: '2', name: 'Lisinopril', dosage: '10mg', time: '20:00', compartmentId: 2, status: MedicationStatus.PENDING },
];

function App() {
  const [view, setView] = useState<ViewState>('dashboard');
  const [medications, setMedications] = useState<Medication[]>(INITIAL_MEDS);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const processSchedule = () => {
    const now = new Date();
    const currentHHMM = now.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' });

    setMedications(prevMeds => prevMeds.map(med => {
      // Logic: If med is PENDING and time matches -> Set to DUE
      if (med.status === MedicationStatus.PENDING && med.time === currentHHMM) {
        addLog(`It's time for ${med.name}. Compartment #${med.compartmentId} UNLOCKED & ALARM ON.`, 'INFO');
        return { ...med, status: MedicationStatus.DUE, lastUpdated: Date.now() };
      }

      // Logic: If DUE and > 30 mins elapsed -> MISSED
      if (med.status === MedicationStatus.DUE && med.lastUpdated) {
         // Using 30 seconds for demo purposes instead of 30 mins
         const elapsed = Date.now() - med.lastUpdated;
         if (elapsed > 30000) { 
           addLog(`ALERT: ${med.name} missed! Notification sent to caregiver.`, 'ALERT');
           return { ...med, status: MedicationStatus.MISSED };
         }
      }

      return med;
    }));
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      processSchedule();
    }, 1000); // 1 sec tick
    return () => clearInterval(timer);
  }, []);

  const addLog = (message: string, type: LogEntry['type']) => {
    const newLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      message,
      type
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const handleAddMedication = (medData: Omit<Medication, 'id' | 'status'>) => {
    const newMed: Medication = {
      ...medData,
      id: Math.random().toString(36).substr(2, 9),
      status: MedicationStatus.PENDING
    };
    setMedications(prev => [...prev, newMed]);
    addLog(`Added ${newMed.name} to schedule for ${newMed.time}`, 'INFO');
  };

  const handleDeleteMedication = (id: string) => {
    setMedications(prev => prev.filter(m => m.id !== id));
    addLog(`Removed medication from schedule`, 'WARNING');
  };

  const handleTakePill = (id: string) => {
    setMedications(prev => prev.map(m => {
      if (m.id === id) {
        if (m.status === MedicationStatus.DUE) {
          addLog(`Success: ${m.name} taken from Compartment #${m.compartmentId}`, 'SUCCESS');
          return { ...m, status: MedicationStatus.TAKEN };
        }
      }
      return m;
    }));
  };

  // Stats calculation
  const stats: AdherenceStats = {
    total: medications.length,
    taken: medications.filter(m => m.status === MedicationStatus.TAKEN).length,
    missed: medications.filter(m => m.status === MedicationStatus.MISSED).length,
    skipped: medications.filter(m => m.status === MedicationStatus.SKIPPED).length,
    score: 0
  };
  stats.score = stats.total > 0 ? (stats.taken / stats.total) * 100 : 100;

  const debugFastForward = () => {
     const pending = medications.find(m => m.status === MedicationStatus.PENDING);
     if (pending) {
       setMedications(prev => prev.map(m => m.id === pending.id ? { ...m, status: MedicationStatus.DUE, lastUpdated: Date.now() } : m));
       addLog(`[DEBUG] Forced trigger for ${pending.name}`, 'INFO');
     }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="w-20 lg:w-72 bg-white border-r border-slate-200 flex flex-col z-20 shadow-sm transition-all duration-300">
        <div className="h-20 flex items-center justify-center lg:justify-start px-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200 shrink-0">
              F
            </div>
            <span className="hidden lg:block font-bold text-xl text-slate-800 tracking-tight">Forget-Me-Not</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          <MenuButton 
            active={view === 'dashboard'} 
            onClick={() => setView('dashboard')} 
            icon={<LayoutDashboard size={20} />} 
            label="Overview" 
          />
          <MenuButton 
            active={view === 'schedule'} 
            onClick={() => setView('schedule')} 
            icon={<CalendarClock size={20} />} 
            label="Medications" 
          />
          <MenuButton 
            active={view === 'consultant'} 
            onClick={() => setView('consultant')} 
            icon={<Stethoscope size={20} />} 
            label="Dr. Consultant" 
          />
          <MenuButton 
            active={view === 'logs'} 
            onClick={() => setView('logs')} 
            icon={<Activity size={20} />} 
            label="Caregiver Logs" 
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 group cursor-pointer hover:border-indigo-200 transition-colors">
                 <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <User size={18} />
                     </div>
                     <div className="hidden lg:block overflow-hidden">
                         <p className="text-sm font-bold text-slate-800 truncate">Martha Jenkins</p>
                         <p className="text-xs text-slate-500 truncate">Patient ID: #8832</p>
                     </div>
                 </div>
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative bg-slate-50/50">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 capitalize tracking-tight">{view === 'consultant' ? 'AI Doctor Consultant' : view}</h1>
            <p className="text-xs text-slate-400 font-medium">Smart Pillbox Management System v1.2</p>
          </div>
          
          <div className="flex items-center gap-4">
             <button 
               onClick={debugFastForward}
               className="hidden md:flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors text-xs font-bold uppercase tracking-wider"
             >
               <Settings size={14} />
               Debug: Force Alarm
             </button>
             <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-indigo-600 cursor-pointer transition-colors">
               <Settings size={20} />
             </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-10">
            
            {/* Simulation Hardware Display - Always visible but collapsible logic could be added */}
            <section className="animate-in fade-in slide-in-from-top-4 duration-700">
              <PillboxSimulator 
                medications={medications}
                onTakePill={handleTakePill}
                currentTime={currentTime}
              />
            </section>

            {/* View Content */}
            <section className="animate-in fade-in zoom-in-95 duration-500 delay-100">
              {view === 'dashboard' && (
                <Dashboard stats={stats} logs={logs} medications={medications} />
              )}

              {view === 'schedule' && (
                <MedicationManager 
                  medications={medications}
                  onAdd={handleAddMedication}
                  onDelete={handleDeleteMedication}
                />
              )}
              
              {view === 'consultant' && (
                <DoctorConsultant medications={medications} />
              )}

              {view === 'logs' && (
                 <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                   <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                      <div>
                        <h2 className="font-bold text-lg text-slate-800">System Activity Log</h2>
                        <p className="text-slate-500 text-sm">Full history of device events and alerts</p>
                      </div>
                      <button onClick={() => setLogs([])} className="text-xs text-red-500 hover:text-red-700 font-medium">Clear History</button>
                   </div>
                   <div className="max-h-[600px] overflow-y-auto">
                     <table className="w-full text-left text-sm text-slate-600">
                       <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200 sticky top-0">
                         <tr>
                           <th className="px-6 py-4">Time</th>
                           <th className="px-6 py-4">Type</th>
                           <th className="px-6 py-4">Event</th>
                         </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-100">
                         {logs.map(log => (
                           <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                             <td className="px-6 py-4 font-mono text-xs text-slate-500">{new Date(log.timestamp).toLocaleString()}</td>
                             <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                  log.type === 'ALERT' ? 'bg-red-100 text-red-700' :
                                  log.type === 'SUCCESS' ? 'bg-emerald-100 text-emerald-700' :
                                  log.type === 'WARNING' ? 'bg-amber-100 text-amber-700' :
                                  'bg-blue-100 text-blue-700'
                                }`}>
                                  {log.type}
                                </span>
                             </td>
                             <td className="px-6 py-4 font-medium text-slate-700">{log.message}</td>
                           </tr>
                         ))}
                         {logs.length === 0 && (
                           <tr><td colSpan={3} className="px-6 py-12 text-center text-slate-400">No logs recorded yet</td></tr>
                         )}
                       </tbody>
                     </table>
                   </div>
                 </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

// Helper component for sidebar menu
const MenuButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 p-3.5 rounded-xl transition-all duration-200 group relative ${
      active 
        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
    }`}
  >
    <div className={`transition-transform duration-200 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>{icon}</div>
    <span className="hidden lg:block font-medium">{label}</span>
    {active && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white/20 rounded-l-full" />}
  </button>
);

export default App;