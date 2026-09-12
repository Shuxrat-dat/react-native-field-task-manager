import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from './keys';
import { Task } from '../types/task';
import { HistoryItem } from '../types/history';
import { ThemeMode } from '../types/theme';

export class AppStorage {
  // --- Tasks ---
  static async getTasks(): Promise<Task[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.TASKS);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('[Storage] Error reading tasks:', error);
      return [];
    }
  }

  static async saveTasks(tasks: Task[]): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
      return true;
    } catch (error) {
      console.error('[Storage] Error saving tasks:', error);
      return false;
    }
  }

  // --- History ---
  static async getHistory(): Promise<HistoryItem[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('[Storage] Error reading history:', error);
      return [];
    }
  }

  static async saveHistory(history: HistoryItem[]): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
      return true;
    } catch (error) {
      console.error('[Storage] Error saving history:', error);
      return false;
    }
  }

  static async appendHistory(item: HistoryItem): Promise<HistoryItem[]> {
    const current = await this.getHistory();
    // Prepend latest item so newest events are first
    const updated = [item, ...current];
    // Keep max 500 history items for memory efficiency
    const trimmed = updated.slice(0, 500);
    await this.saveHistory(trimmed);
    return trimmed;
  }

  // --- Deleted Queue for Sync ---
  static async getDeletedQueue(): Promise<string[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DELETED_QUEUE);
      if (!data) return [];
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('[Storage] Error reading deleted queue:', error);
      return [];
    }
  }

  static async saveDeletedQueue(ids: string[]): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DELETED_QUEUE, JSON.stringify(ids));
      return true;
    } catch (error) {
      console.error('[Storage] Error saving deleted queue:', error);
      return false;
    }
  }

  static async addToDeletedQueue(id: string): Promise<void> {
    const queue = await this.getDeletedQueue();
    if (!queue.includes(id)) {
      queue.push(id);
      await this.saveDeletedQueue(queue);
    }
  }

  static async removeFromDeletedQueue(id: string): Promise<void> {
    const queue = await this.getDeletedQueue();
    const filtered = queue.filter(item => item !== id);
    await this.saveDeletedQueue(filtered);
  }

  // --- Theme Mode ---
  static async getThemeMode(): Promise<ThemeMode> {
    try {
      const mode = await AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE);
      if (mode === 'light' || mode === 'dark' || mode === 'system') {
        return mode;
      }
      return 'system';
    } catch {
      return 'system';
    }
  }

  static async saveThemeMode(mode: ThemeMode): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, mode);
      return true;
    } catch (error) {
      console.error('[Storage] Error saving theme mode:', error);
      return false;
    }
  }

  // --- Server URL ---
  static async getServerUrl(): Promise<string> {
    try {
      const url = await AsyncStorage.getItem(STORAGE_KEYS.SERVER_URL);
      return url || 'http://10.0.2.2:3000'; // Default for Android Emulator
    } catch {
      return 'http://10.0.2.2:3000';
    }
  }

  static async saveServerUrl(url: string): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SERVER_URL, url);
      return true;
    } catch (error) {
      console.error('[Storage] Error saving server URL:', error);
      return false;
    }
  }

  // --- Clear all data (For testing/reset) ---
  static async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.TASKS,
      STORAGE_KEYS.HISTORY,
      STORAGE_KEYS.DELETED_QUEUE,
    ]);
  }
}
