import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { BentoState, FocusTask, SessionState, DailyHistory } from '@/types/focus';
import { loadBentoState, saveBentoState } from '@/utils/storage';
import {
  calculateMonthlyProgress,
  calculateStreak,
  calculateTotalCompletedTasks,
  calculateTotalFocusedMinutes,
  getTodayDateString,
  getLogicalDateString,
  shouldPerformReset,
  getMonthlyGridData,
} from '@/utils/date';
import * as Haptics from 'expo-haptics';

interface BentoContextType {
  tasks: FocusTask[];
  isLoaded: boolean;
  notes: string;

  // Notes operations
  updateNotes: (notes: string) => void;

  // Task operations
  addTask: (title: string, durationMinutes: number) => boolean;
  editTask: (id: string, title: string, durationMinutes: number) => boolean;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => void;

  // Timer (per-task)
  activeSession: SessionState | null;
  startTaskTimer: (taskId: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  completeCurrentTask: () => void;
  cancelTimer: () => void;

  // Progress
  monthlyProgress: { completedDays: number; totalDays: number };
  streak: number;
  totalFocusedMinutes: number;
  totalCompletedTasks: number;
  monthlyGridData: { date: string; intensity: 0 | 1 | 2 | 3 }[];

  // Celebration
  showCelebration: boolean;
  lastCompletedTaskInfo: { title: string; durationMinutes: number } | null;
  closeCelebration: () => void;
}

const BentoContext = createContext<BentoContextType | undefined>(undefined);

export const BentoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<FocusTask[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [history, setHistory] = useState<BentoState['history']>([]);
  const [settings, setSettings] = useState<BentoState['settings']>({ resetHour: 20 });
  const [meta, setMeta] = useState<BentoState['meta']>({ lastResetDate: '' });
  const [activeSession, setActiveSession] = useState<SessionState | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);
  const [lastCompletedTaskInfo, setLastCompletedTaskInfo] = useState<{ title: string; durationMinutes: number } | null>(null);

  const tasksRef = useRef(tasks);
  const historyRef = useRef(history);
  const settingsRef = useRef(settings);
  const metaRef = useRef(meta);

  useEffect(() => { tasksRef.current = tasks; }, [tasks]);
  useEffect(() => { historyRef.current = history; }, [history]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { metaRef.current = meta; }, [meta]);

  // ----- Reset logic -----
  const performDailyReset = (
    currentTasks: FocusTask[],
    currentHistory: DailyHistory[],
    currentMeta: BentoState['meta'],
    currentSettings: BentoState['settings'],
  ) => {
    // Archive today's completed tasks to history
    const todayStr = getTodayDateString();
    const completedCount = currentTasks.filter((t) => t.completed).length;
    const totalCount = currentTasks.length;

    let newHistory = [...currentHistory];
    if (totalCount > 0) {
      const existingIdx = newHistory.findIndex((h) => h.date === todayStr);
      if (existingIdx !== -1) {
        newHistory[existingIdx] = { date: todayStr, completedTasks: completedCount, totalTasks: totalCount };
      } else {
        newHistory = [...newHistory, { date: todayStr, completedTasks: completedCount, totalTasks: totalCount }];
      }
    }

    // Keep only incomplete tasks for the next day
    const carryOverTasks = currentTasks
      .filter((t) => !t.completed)
      .map((t) => ({ ...t, createdAt: new Date().toISOString() }));

    const logicalDate = getLogicalDateString(currentSettings.resetHour);
    const newMeta = { lastResetDate: logicalDate };

    setTasks(carryOverTasks);
    setHistory(newHistory);
    setMeta(newMeta);
    setActiveSession(null);

    return { newTasks: carryOverTasks, newHistory, newMeta };
  };

  const checkAndReset = (
    currentTasks: FocusTask[],
    currentHistory: DailyHistory[],
    currentMeta: BentoState['meta'],
    currentSettings: BentoState['settings'],
  ) => {
    const { lastResetDate } = currentMeta;
    const { resetHour } = currentSettings;

    if (!lastResetDate) {
      // First ever launch — set meta without resetting
      const logicalDate = getLogicalDateString(resetHour);
      setMeta({ lastResetDate: logicalDate });
      return;
    }

    if (shouldPerformReset(lastResetDate, resetHour)) {
      // The reset boundary has passed since the last reset — perform reset
      const logicalDate = getLogicalDateString(resetHour);
      if (logicalDate !== lastResetDate) {
        performDailyReset(currentTasks, currentHistory, currentMeta, currentSettings);
      }
    }
  };

  // Load state on startup
  useEffect(() => {
    (async () => {
      const state = await loadBentoState();
      const loadedTasks = state.tasks;
      const loadedHistory = state.history;
      const loadedSettings = state.settings;
      const loadedMeta = state.meta;

      // Check for reset before setting state
      const now = Date.now();

      // Restore active session if still valid
      if (state.activeSession) {
        const remaining = Math.max(0, Math.ceil((state.activeSession.endTime - now) / 1000));
        if (remaining > 0 && state.activeSession.isRunning && !state.activeSession.isPaused) {
          setActiveSession({ ...state.activeSession, remainingSeconds: remaining });
        } else if (state.activeSession.isPaused) {
          setActiveSession(state.activeSession);
        }
        // If time has elapsed and session was running, just clear it
      }

      setTasks(loadedTasks);
      setNotes(state.notes ?? '');
      setHistory(loadedHistory);
      setSettings(loadedSettings);
      setMeta(loadedMeta);
      setIsLoaded(true);

      // Check reset after state is applied
      checkAndReset(loadedTasks, loadedHistory, loadedMeta, loadedSettings);
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // AppState listener — check reset when app becomes active
  useEffect(() => {
    const handleAppStateChange = (state: AppStateStatus) => {
      if (state === 'active') {
        checkAndReset(tasksRef.current, historyRef.current, metaRef.current, settingsRef.current);
      }
    };
    const sub = AppState.addEventListener('change', handleAppStateChange);
    return () => sub.remove();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist whenever state changes
  useEffect(() => {
    if (!isLoaded) return;
    saveBentoState({ tasks, history, settings, meta, activeSession, notes });
  }, [tasks, history, settings, meta, activeSession, notes, isLoaded]);

  // ----- Task Operations -----
  const addTask = (title: string, durationMinutes: number): boolean => {
    const trimmed = title.trim();
    if (!trimmed || tasks.length >= 3) return false;
    const newTask: FocusTask = {
      id: Date.now().toString(),
      title: trimmed,
      durationMinutes: Math.max(1, durationMinutes),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [...prev, newTask]);
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    return true;
  };

  const editTask = (id: string, title: string, durationMinutes: number): boolean => {
    const trimmed = title.trim();
    if (!trimmed) return false;
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, title: trimmed, durationMinutes: Math.max(1, durationMinutes) } : task
      )
    );
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    return true;
  };

  const deleteTask = (id: string) => {
    // If the active session is for this task, cancel it
    if (activeSession?.taskId === id) {
      setActiveSession(null);
    }
    setTasks((prev) => prev.filter((task) => task.id !== id));
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
  };

  const completeTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
  };

  // ----- Timer Operations -----
  const startTaskTimer = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const durationMs = task.durationMinutes * 60 * 1000;
    const endTime = Date.now() + durationMs;

    setActiveSession({
      taskId,
      taskTitle: task.title,
      durationMinutes: task.durationMinutes,
      endTime,
      remainingSeconds: task.durationMinutes * 60,
      isRunning: true,
      isPaused: false,
    });
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
  };

  const pauseTimer = () => {
    if (!activeSession || !activeSession.isRunning || activeSession.isPaused) return;
    const remaining = Math.max(0, Math.ceil((activeSession.endTime - Date.now()) / 1000));
    setActiveSession((prev) =>
      prev ? { ...prev, remainingSeconds: remaining, isPaused: true, isRunning: false } : null
    );
  };

  const resumeTimer = () => {
    if (!activeSession || !activeSession.isPaused) return;
    const newEndTime = Date.now() + activeSession.remainingSeconds * 1000;
    setActiveSession((prev) =>
      prev ? { ...prev, endTime: newEndTime, isPaused: false, isRunning: true } : null
    );
  };

  const completeCurrentTask = () => {
    if (!activeSession) return;
    const taskId = activeSession.taskId;

    // Mark task completed
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: true } : t))
    );

    // Record to history
    const todayStr = getTodayDateString();
    setHistory((prev) => {
      const currentTasks = tasksRef.current;
      const completedCount = currentTasks.filter((t) => t.id === taskId || t.completed).length;
      const totalCount = currentTasks.length;
      const existingIdx = prev.findIndex((h) => h.date === todayStr);
      if (existingIdx !== -1) {
        const updated = [...prev];
        updated[existingIdx] = {
          date: todayStr,
          completedTasks: Math.max(updated[existingIdx].completedTasks, completedCount),
          totalTasks: Math.max(updated[existingIdx].totalTasks, totalCount),
        };
        return updated;
      }
      return [...prev, { date: todayStr, completedTasks: completedCount, totalTasks: totalCount }];
    });

    setLastCompletedTaskInfo({
      title: activeSession.taskTitle,
      durationMinutes: activeSession.durationMinutes,
    });
    setActiveSession(null);
    setShowCelebration(true);
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch {}
  };

  const cancelTimer = () => {
    setActiveSession(null);
  };

  // ----- Derived state -----
  const monthlyProgress = calculateMonthlyProgress(history);
  const streak = calculateStreak(history);
  const totalFocusedMinutes = calculateTotalFocusedMinutes(history);
  const totalCompletedTasks = calculateTotalCompletedTasks(history);
  const monthlyGridData = getMonthlyGridData(history);

  const updateNotes = (newNotes: string) => {
    setNotes(newNotes);
  };

  return (
    <BentoContext.Provider
      value={{
        tasks,
        isLoaded,
        notes,
        updateNotes,
        addTask,
        editTask,
        deleteTask,
        completeTask,
        activeSession,
        startTaskTimer,
        pauseTimer,
        resumeTimer,
        completeCurrentTask,
        cancelTimer,
        monthlyProgress,
        streak,
        totalFocusedMinutes,
        totalCompletedTasks,
        monthlyGridData,
        showCelebration,
        lastCompletedTaskInfo,
        closeCelebration: () => setShowCelebration(false),
      }}>
      {children}
    </BentoContext.Provider>
  );
};

export const useBento = () => {
  const context = useContext(BentoContext);
  if (!context) {
    throw new Error('useBento must be used within a BentoProvider');
  }
  return context;
};
