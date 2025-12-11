import React from 'react';
import { Medication, MedicationStatus } from '../types';
import { CheckCircle, AlertCircle, BellRing, Wifi } from 'lucide-react';

interface PillboxSimulatorProps {
  medications: Medication[];
  onTakePill: (id: string) => void;
  currentTime: Date;
}

const PillboxSimulator: React.FC<PillboxSimulatorProps> = ({ medications, onTakePill, currentTime }) => {
  const compartments = Array.from({ length: 7 }, (_, i) => i + 1);

  const getCompartmentMeds = (compartmentId: number) => {
    return medications.filter(m => m.compartmentId === compartmentId);
  };

  const isCompartmentActive = (meds: Medication[]) => {
    return meds.some(m => m.status === MedicationStatus.DUE);
  };

  const isCompartmentMissed = (meds: Medication[]) => {
    return meds.some(m => m.status === MedicationStatus.MISSED);
  };

  return (
    <div className="bg-slate-900 rounded-3xl p-1 shadow-2xl ring-1 ring-slate-900/5 max-w-5xl mx-auto transform transition-all">
      {/* Hardware Casing */}
      <div className="bg-slate-800 rounded-[22px] p-6 relative overflow-hidden">
        {/* Texture/Gloss overlay */}
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
        
        {/* Status Bar */}
        <div className="flex justify-between items-end mb-8 relative z-10 border-b border-slate-700 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
               <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse"></div>
               <span className="text-xs font-mono text-emerald-500 tracking-wider">SYSTEM_ONLINE</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">SmartDispense Pro</h2>
          </div>
          <div className="flex flex-col items-end">
             <div className="flex items-center gap-2 text-slate-400 mb-1">
                <Wifi size={14} />
                <span className="text-[10px] font-mono">5G CONNECTED</span>
             </div>
             <p className="text-3xl font-mono font-light text-white tabular-nums tracking-widest bg-black/20 px-3 py-1 rounded-lg border border-white/5">
                {currentTime.toLocaleTimeString([], { hour12: false })}
             </p>
          </div>
        </div>

        {/* The Compartment Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 relative z-10">
          {compartments.map((compartmentId) => {
            const meds = getCompartmentMeds(compartmentId);
            const isActive = isCompartmentActive(meds);
            const isMissed = isCompartmentMissed(meds);
            const isComplete = meds.length > 0 && meds.every(m => m.status === MedicationStatus.TAKEN);
            
            // Base compartment styles
            let bgClass = "bg-slate-700";
            let borderClass = "border-slate-600";
            let glowClass = "";

            if (isActive) {
              bgClass = "bg-slate-700";
              borderClass = "border-red-500";
              glowClass = "shadow-[0_0_30px_rgba(239,68,68,0.4)] ring-2 ring-red-500 animate-pulse z-20 scale-105";
            } else if (isMissed) {
              bgClass = "bg-slate-700";
              borderClass = "border-amber-500";
            } else if (isComplete) {
              borderClass = "border-emerald-500/50";
              bgClass = "bg-emerald-900/10";
            }

            return (
              <button 
                key={compartmentId}
                onClick={() => {
                   const dueMeds = meds.filter(m => m.status === MedicationStatus.DUE);
                   dueMeds.forEach(m => onTakePill(m.id));
                }}
                disabled={!isActive} // Only interactive when active for realism in this demo mode
                className={`
                  group relative h-48 rounded-xl border-2 transition-all duration-300 flex flex-col justify-between p-3 overflow-hidden
                  ${bgClass} ${borderClass} ${glowClass}
                  ${!isActive ? 'opacity-80 hover:opacity-100 hover:border-slate-500' : 'cursor-pointer'}
                `}
              >
                {/* Lid/Hinge Graphic */}
                <div className="absolute top-0 left-0 w-full h-4 bg-black/20 border-b border-white/5" />
                
                {/* ID Number */}
                <div className="mt-2 text-xs font-mono text-slate-500">#{compartmentId.toString().padStart(2, '0')}</div>

                {/* Contents Visualization */}
                <div className="flex-1 flex flex-col items-center justify-center gap-1 my-2">
                   {meds.length === 0 ? (
                      <span className="text-[10px] text-slate-600 uppercase tracking-widest">Empty</span>
                   ) : (
                      <>
                        {/* Pill Graphics */}
                        <div className="flex flex-wrap justify-center gap-1 mb-2">
                           {meds.map((m, idx) => (
                             <div key={idx} className={`w-3 h-8 rounded-full shadow-sm transform rotate-45 ${
                                m.status === MedicationStatus.TAKEN ? 'opacity-20 grayscale' : 'bg-white'
                             }`} />
                           ))}
                        </div>
                        {/* Labels */}
                        <div className="space-y-1 w-full text-center">
                           {meds.map(m => (
                             <div key={m.id} className={`text-[10px] font-medium px-1.5 py-0.5 rounded truncate ${
                               m.status === MedicationStatus.TAKEN ? 'text-slate-500 line-through' : 'text-slate-200 bg-slate-600'
                             }`}>
                               {m.name}
                             </div>
                           ))}
                        </div>
                      </>
                   )}
                </div>

                {/* State Indicators */}
                <div className="h-6 flex items-center justify-center">
                   {isActive && (
                      <div className="flex items-center gap-1 text-red-400 animate-bounce font-bold text-xs">
                         <BellRing size={12} /> OPEN LID
                      </div>
                   )}
                   {isComplete && <CheckCircle size={16} className="text-emerald-500" />}
                   {isMissed && <AlertCircle size={16} className="text-amber-500" />}
                </div>

                {/* Glass Reflection Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/5 to-white/10 pointer-events-none rounded-lg" />
              </button>
            );
          })}
        </div>
      </div>
      
      {/* Legend / Footer */}
      <div className="flex items-center justify-center gap-6 py-3 px-4 text-[10px] font-mono text-slate-400 uppercase tracking-wider">
        <div className="flex items-center gap-1.5">
           <div className="w-2 h-2 rounded-full bg-slate-600 border border-slate-500"></div> Pending
        </div>
        <div className="flex items-center gap-1.5">
           <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_5px_red]"></div> Active Alarm
        </div>
        <div className="flex items-center gap-1.5">
           <div className="w-2 h-2 rounded-full bg-emerald-900 border border-emerald-500"></div> Taken
        </div>
      </div>
    </div>
  );
};

export default PillboxSimulator;