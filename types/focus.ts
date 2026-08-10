export interface FocusTask {
  id: string;
  title: string;
  durationMinutes: number;
  completed: boolean;
  createdAt: string; // ISO string
}

export interface DailyHistory {
  date: string; // YYYY-MM-DD
  completedTasks: number;
  totalTasks: number;
}

export interface SessionState {
  taskId: string;
  taskTitle: string;
  durationMinutes: number;
  endTime: number; // timestamp in milliseconds
  remainingSeconds: number;
  isRunning: boolean;
  isPaused: boolean;
}

export interface BentoSettings {
  resetHour: number; // 20 for 8:00 PM
}

export interface BentoMeta {
  lastResetDate: string; // YYYY-MM-DD
}

export interface BentoState {
  tasks: FocusTask[];
  history: DailyHistory[];
  settings: BentoSettings;
  meta: BentoMeta;
  activeSession: SessionState | null;
  notes: string;
}

