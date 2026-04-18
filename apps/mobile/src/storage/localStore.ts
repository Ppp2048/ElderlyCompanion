import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MobileSessionState } from '../types';

const STORAGE_KEY = 'elderly-companion-session';

export async function saveSessionState(state: MobileSessionState) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export async function loadSessionState(): Promise<MobileSessionState | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as MobileSessionState) : null;
}
