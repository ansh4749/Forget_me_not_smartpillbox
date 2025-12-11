import React, { useState, useRef, useEffect } from 'react';
import { Medication, ChatMessage } from '../types';
import { createDoctorChat } from '../services/geminiService';
import { Send, User, Stethoscope, Bot, AlertCircle, Sparkles, Loader2 } from 'lucide-react';
import { Chat, GenerateContentResponse } from "@google/genai";

interface DoctorConsultantProps {
  medications: Medication[];
}

const DoctorConsultant: React.FC<DoctorConsultantProps> = ({ medications }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Hello. I am your AI Medical Consultant. I have analyzed the patient's current regimen containing ${medications.length} medications. How can I assist you today?`,
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize chat session when medications change
  useEffect(() => {
    chatSessionRef.current = createDoctorChat(medications);
  }, [medications]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || !chatSessionRef.current) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response: GenerateContentResponse = await chatSessionRef.current.sendMessage({ message: userMsg.text });
      
      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text || "I apologize, I couldn't process that request.",
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, modelMsg]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "I'm having trouble connecting to the medical database. Please try again.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickActions = [
    "Check for interactions",
    "Dietary restrictions?",
    "Side effects to watch",
    "Missed dose advice"
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)] min-h-[500px]">
      {/* Left Sidebar: Context */}
      <div className="lg:col-span-1 flex flex-col gap-4">
        <div className="bg-gradient-to-br from-teal-600 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white/20 rounded-lg">
              <Stethoscope className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold">Consultant</h2>
          </div>
          <p className="text-teal-50 text-sm mb-4">
            AI-powered analysis based on the active medication schedule.
          </p>
          <div className="bg-black/20 rounded-lg p-3 text-xs text-teal-100 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Disclaimer: This tool provides information, not medical diagnosis. Always consult a human doctor.</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex-1 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-semibold text-slate-700 text-sm">Active Context</h3>
          </div>
          <div className="p-4 overflow-y-auto flex-1 space-y-3">
             {medications.length === 0 ? (
               <p className="text-slate-400 text-sm text-center italic">No medications configured.</p>
             ) : (
               medications.map(med => (
                 <div key={med.id} className="text-sm bg-slate-50 border border-slate-100 p-3 rounded-xl hover:border-teal-200 transition-colors cursor-pointer group"
                      onClick={() => setInput(`Tell me about ${med.name}`)}>
                   <div className="flex justify-between items-start">
                     <span className="font-medium text-slate-800">{med.name}</span>
                     <span className="text-xs bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500">{med.dosage}</span>
                   </div>
                   <p className="text-xs text-slate-500 mt-1">Scheduled: {med.time}</p>
                   <p className="text-[10px] text-teal-600 mt-2 opacity-0 group-hover:opacity-100 transition-opacity font-medium">Click to ask</p>
                 </div>
               ))
             )}
          </div>
        </div>
      </div>

      {/* Right: Chat Interface */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white text-teal-600 border border-slate-200'
              }`}>
                {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
              </div>
              <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                  : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-white text-teal-600 border border-slate-200 flex items-center justify-center shrink-0 shadow-sm">
                <Bot size={20} />
              </div>
              <div className="bg-white border border-slate-100 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                 <Loader2 className="w-4 h-4 animate-spin text-teal-500" />
                 <span className="text-xs text-slate-400">Dr. AI is thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100">
          {/* Quick Actions */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
            {quickActions.map((action) => (
              <button
                key={action}
                onClick={() => { setInput(action); }}
                className="whitespace-nowrap px-3 py-1.5 rounded-full bg-teal-50 text-teal-700 text-xs font-medium border border-teal-100 hover:bg-teal-100 transition-colors flex items-center gap-1.5"
              >
                <Sparkles size={12} />
                {action}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="relative flex items-end gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about interactions, side effects, or schedule..."
                className="w-full pl-4 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                disabled={isLoading}
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              <Send size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DoctorConsultant;