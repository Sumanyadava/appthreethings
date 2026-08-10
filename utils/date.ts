import { DailyHistory } from '@/types/focus';

// ----- Formatting -----

export function formatHeaderDate(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  return `${day} ${month}`;
}

export function getTodayFormatted(): string {
  return formatHeaderDate();
}

export function getTodayDateString(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format duration in minutes to HH:MM or MM:SS.
 * e.g. 90 → "01:30", 45 → "00:45"
 */
export function formatDurationMinutes(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}m`;
}

/**
 * Format remaining seconds as MM:SS or HH:MM:SS.
 */
export function formatTimerSeconds(totalSec: number): string {
  const s = Math.max(0, totalSec);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// ----- Reset Logic -----

/**
 * Get the 8 PM reset boundary timestamp for a given date string (YYYY-MM-DD).
 */
export function getResetTimestamp(dateStr: string, resetHour: number): number {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day, resetHour, 0, 0, 0);
  return d.getTime();
}

/**
 * Returns the "logical date" based on the 8 PM reset boundary.
 * Before 8 PM → today's date string.
 * After 8 PM → tomorrow's date string.
 */
export function getLogicalDateString(resetHour: number = 20): string {
  const now = new Date();
  if (now.getHours() >= resetHour) {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return getDateString(tomorrow);
  }
  return getDateString(now);
}

/**
 * Determines whether a reset should happen.
 * A reset is needed if the 8 PM boundary has been crossed since lastResetDate.
 */
export function shouldPerformReset(lastResetDate: string, resetHour: number = 20): boolean {
  const now = Date.now();
  // The reset boundary on the lastResetDate
  const lastResetBoundary = getResetTimestamp(lastResetDate, resetHour);

  // If current time is past the 8 PM of the last reset date, we need to reset
  return now >= lastResetBoundary;
}

// ----- Progress -----

export function getDaysInCurrentMonth(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
}

export function calculateMonthlyProgress(history: DailyHistory[]): {
  completedDays: number;
  totalDays: number;
} {
  const now = new Date();
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const completedDaysSet = new Set<string>();
  history.forEach((entry) => {
    if (entry.date.startsWith(yearMonth) && entry.completedTasks > 0) {
      completedDaysSet.add(entry.date);
    }
  });
  return {
    completedDays: completedDaysSet.size,
    totalDays: getDaysInCurrentMonth(),
  };
}

/**
 * Returns an array of {date, intensity} for each day of the current month.
 * Intensity: 0 = none, 1 = partial (1/3), 2 = good (2/3), 3 = full (3/3)
 */
export function getMonthlyGridData(
  history: DailyHistory[]
): { date: string; intensity: 0 | 1 | 2 | 3 }[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = getTodayDateString();

  const historyMap = new Map<string, DailyHistory>();
  history.forEach((h) => historyMap.set(h.date, h));

  const result: { date: string; intensity: 0 | 1 | 2 | 3 }[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    // Only compute up to today
    if (dateStr > todayStr) {
      result.push({ date: dateStr, intensity: 0 });
      continue;
    }
    const entry = historyMap.get(dateStr);
    if (!entry) {
      result.push({ date: dateStr, intensity: 0 });
    } else {
      const total = Math.max(entry.totalTasks, 1);
      const ratio = entry.completedTasks / total;
      let intensity: 0 | 1 | 2 | 3 = 0;
      if (ratio > 0 && ratio < 0.5) intensity = 1;
      else if (ratio >= 0.5 && ratio < 1) intensity = 2;
      else if (ratio >= 1) intensity = 3;
      result.push({ date: dateStr, intensity });
    }
  }
  return result;
}

export function calculateStreak(history: DailyHistory[]): number {
  const completedDates = new Set(
    history.filter((item) => item.completedTasks > 0).map((item) => item.date)
  );

  let streak = 0;
  const today = new Date();
  const todayStr = getTodayDateString();
  const isTodayDone = completedDates.has(todayStr);

  let checkDate = new Date(today);
  if (!isTodayDone) {
    checkDate.setDate(checkDate.getDate() - 1);
  }

  while (true) {
    const dateStr = getDateString(checkDate);
    if (completedDates.has(dateStr)) {
      streak += 1;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function calculateTotalFocusedMinutes(history: DailyHistory[]): number {
  // Each completed task session tracked via history — approximate 45 min/task average
  // In real implementation you'd sum up durationMinutes from history
  return history.reduce((sum, h) => sum + h.completedTasks * 45, 0);
}

export function calculateTotalCompletedTasks(history: DailyHistory[]): number {
  return history.reduce((sum, h) => sum + h.completedTasks, 0);
}
