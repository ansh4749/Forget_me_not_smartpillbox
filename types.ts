export enum MedicationStatus {
  PENDING = 'PENDING',
  DUE = 'DUE',
  TAKEN = 'TAKEN',
  MISSED = 'MISSED',
  SKIPPED = 'SKIPPED'
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  time: string; // HH:MM 24h format
  notes?: string;
  compartmentId: number; // 1-7 (Simulating a weekly or daily multi-slot box)
  status: MedicationStatus;
  lastUpdated?: number;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  message: string;
  type: 'INFO' | 'ALERT' | 'SUCCESS' | 'WARNING';
}

export interface AdherenceStats {
  taken: number;
  missed: number;
  skipped: number;
  total: number;
  score: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type ViewState = 'dashboard' | 'schedule' | 'logs' | 'consultant';