import React, { useState } from 'react';
import { Medication, MedicationStatus } from '../types';
import { Plus, Trash2, Wand2, Loader2, Clock, Pill as PillIcon } from 'lucide-react';
import { parseMedicationInstruction } from '../services/geminiService';

interface MedicationManagerProps {
  medications: Medication[];
  onAdd: (med: Omit<Medication, 'id' | 'status'>) => void;
  onDelete: (id: string) => void;
}

const MedicationManager: React.FC<MedicationManagerProps> = ({ medications, onAdd, onDelete }) => {
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAISubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setIsProcessing(true);
    setError(null);
    try {
      const result = await parseMedicationInstruction(inputValue);
      
      // Auto-assign next available compartment for simplicity (1-7)
      // In a real app, this logic would be more complex
      const usedCompartments = medications.map(m => m.compartmentId);
      let nextCompartment = 1;
      for (let i = 1; i <= 7; i++) {
        if (!usedCompartments.includes(i)) {
          nextCompartment = i;
          break;
        }
      }

      onAdd({
        name: result.name,
        dosage: result.dosage,
        time: result.time,
        compartmentId: nextCompartment,
        notes: result.notes
      });
      setInputValue('');
    } catch (err) {
      setError("Failed to understand. Try 'Take 1 Aspirin at 09:00'.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Input Section */}
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex items-center gap-3 mb-4">
             <div className="p-2 bg-white/20 rounded-lg">
                <Wand2 className="w-6 h-6" />
             </div>
             <h2 className="text-xl font-bold">Smart Schedule Assistant</h2>
          </div>
          <p className="text-blue-100 mb-6 text-sm">
            Just type naturally. Our AI will configure the pillbox schedule for you.
            <br/><span className="italic opacity-70">"Take Metformin 500mg daily at 8am"</span>
          </p>
          
          <form onSubmit={handleAISubmit} className="relative">
             <input
               type="text"
               value={inputValue}
               onChange={(e) => setInputValue(e.target.value)}
               placeholder="e.g., Take 1 blue pill at 14:30..."
               className="w-full pl-4 pr-12 py-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-md"
               disabled={isProcessing}
             />
             <button
                type="submit"
                disabled={isProcessing || !inputValue}
                className="absolute right-2 top-2 bottom-2 aspect-square bg-white text-blue-600 rounded-lg flex items-center justify-center hover:bg-blue-50 transition-colors disabled:opacity-50"
             >
                {isProcessing ? <Loader2 className="animate-spin w-5 h-5" /> : <Plus className="w-6 h-6" />}
             </button>
          </form>
          {error && <p className="text-red-300 text-sm mt-2">{error}</p>}
        </div>

        <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100 text-yellow-800 text-sm">
           <strong>Note:</strong> This simulates setting up the hardware RTC. In the real device, this would sync over Wi-Fi/GSM to the NodeMCU.
        </div>
      </div>

      {/* List Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
           <h3 className="font-semibold text-slate-700">Active Schedule</h3>
           <span className="text-xs font-mono bg-slate-200 px-2 py-1 rounded text-slate-600">{medications.length}/7 Compartments</span>
        </div>
        <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
          {medications.length === 0 && (
             <div className="p-8 text-center text-slate-400">
                No medications configured.
             </div>
          )}
          {medications.map((med) => (
            <div key={med.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                    {med.compartmentId}
                 </div>
                 <div>
                    <h4 className="font-medium text-slate-900 flex items-center gap-2">
                       {med.name}
                       <span className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">{med.dosage}</span>
                    </h4>
                    <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                       <span className="flex items-center gap-1"><Clock size={14} /> {med.time}</span>
                       {med.notes && <span>• {med.notes}</span>}
                    </div>
                 </div>
              </div>
              <button 
                onClick={() => onDelete(med.id)}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Remove from schedule"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MedicationManager;