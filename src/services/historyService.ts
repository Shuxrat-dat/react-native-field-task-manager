import { ActionType, HistoryItem } from '../types/history';
import { AppStorage } from '../storage/asyncStorage';

export class HistoryService {
  static async logEvent(
    taskId: string,
    actionType: ActionType,
    description: string,
    taskTitle?: string
  ): Promise<HistoryItem> {
    const item: HistoryItem = {
      id: `hist_${Date.now()}_${Math.random().toString(36).substr(2, 7)}`,
      taskId,
      taskTitle,
      timestamp: new Date().toISOString(),
      actionType,
      description,
    };

    await AppStorage.appendHistory(item);
    return item;
  }

  static async getHistory(): Promise<HistoryItem[]> {
    return await AppStorage.getHistory();
  }

  static async getTaskHistory(taskId: string): Promise<HistoryItem[]> {
    const history = await AppStorage.getHistory();
    return history.filter(item => item.taskId === taskId);
  }
}
