import AsyncStorage from '@react-native-async-storage/async-storage';
import { BentoState } from '@/types/focus';

const BENTO_STORAGE_KEY = '@bento_focus_v1_1_state';

const defaultState: BentoState = {
  tasks: [],
  history: [],
  settings: { resetHour: 20 },
  meta: { lastResetDate: '' },
  activeSession: null,
  notes: '',
};

export async function loadBentoState(): Promise<BentoState> {
  try {
    const data = await AsyncStorage.getItem(BENTO_STORAGE_KEY);
    if (!data) return defaultState;
    const parsed = JSON.parse(data);
    return {
      tasks: parsed.tasks ?? [],
      history: parsed.history ?? [],
      settings: parsed.settings ?? { resetHour: 20 },
      meta: parsed.meta ?? { lastResetDate: '' },
      activeSession: parsed.activeSession ?? null,
      notes: parsed.notes ?? '',
    };
  } catch (error) {
    console.error('Failed to load Bento state from storage:', error);
    return defaultState;
  }
}

export async function saveBentoState(state: BentoState): Promise<void> {
  try {
    await AsyncStorage.setItem(BENTO_STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save Bento state to storage:', error);
  }
}
