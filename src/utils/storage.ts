// Copyright 2026 Zozimus Technologies
import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = '@qr_scan_history';

export interface ScanRecord {
  id: string;
  value: string;
  timestamp: number;
  isUrl: boolean;
}

export async function loadHistory(): Promise<ScanRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as ScanRecord[]) : [];
  } catch {
    return [];
  }
}

export async function addScan(value: string): Promise<ScanRecord[]> {
  const history = await loadHistory();
  const isUrl = (() => {
    try {
      const u = new URL(value);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  })();
  const record: ScanRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    value,
    timestamp: Date.now(),
    isUrl,
  };
  // Avoid storing exact duplicates in a row
  if (history.length > 0 && history[0].value === value) {
    return history;
  }
  const updated = [record, ...history].slice(0, 100); // cap at 100 entries
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export async function deleteScan(id: string): Promise<ScanRecord[]> {
  const history = await loadHistory();
  const updated = history.filter(r => r.id !== id);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export async function clearHistory(): Promise<void> {
  await AsyncStorage.removeItem(HISTORY_KEY);
}

export function formatTimestamp(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
