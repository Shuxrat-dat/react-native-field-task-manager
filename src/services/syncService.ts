import NetInfo from '@react-native-community/netinfo';
import { TaskApi } from '../api/taskApi';
import { ApiClient } from '../api/client';
import { AppStorage } from '../storage/asyncStorage';
import { HistoryService } from './historyService';
import { Task } from '../types/task';

export interface SyncResult {
  success: boolean;
  pushedCount: number;
  pulledCount: number;
  deletedCount: number;
  failedCount: number;
  message: string;
}

export class SyncService {
  private static isSyncing = false;

  static async isNetworkConnected(): Promise<boolean> {
    try {
      const state = await NetInfo.fetch();
      return !!(state.isConnected && state.isInternetReachable !== false);
    } catch {
      return false;
    }
  }

  static async synchronize(): Promise<SyncResult> {
    if (this.isSyncing) {
      return {
        success: false,
        pushedCount: 0,
        pulledCount: 0,
        deletedCount: 0,
        failedCount: 0,
        message: 'Sync already in progress',
      };
    }

    this.isSyncing = true;
    let pushedCount = 0;
    let pulledCount = 0;
    let deletedCount = 0;
    let failedCount = 0;

    await HistoryService.logEvent(
      'system',
      'SYNC_STARTED',
      'Data synchronization cycle initiated.'
    );

    try {
      // 1. Check network & server availability
      const isOnline = await this.isNetworkConnected();
      const isServerHealthy = isOnline ? await ApiClient.checkHealth() : false;

      if (!isOnline || !isServerHealthy) {
        const errorMsg = !isOnline
          ? 'No internet connection available.'
          : 'Mock REST server unreachable at configured address.';

        await HistoryService.logEvent('system', 'SYNC_FAILED', errorMsg);
        this.isSyncing = false;
        return {
          success: false,
          pushedCount: 0,
          pulledCount: 0,
          deletedCount: 0,
          failedCount: 0,
          message: errorMsg,
        };
      }

      // 2. Process locally deleted items
      const deletedQueue = await AppStorage.getDeletedQueue();
      for (const id of deletedQueue) {
        const delRes = await TaskApi.deleteTask(id);
        if (delRes.success || delRes.error?.includes('404')) {
          await AppStorage.removeFromDeletedQueue(id);
          deletedCount++;
        }
      }

      // 3. Fetch remote tasks
      const remoteRes = await TaskApi.getTasks();
      if (!remoteRes.success) {
        throw new Error(remoteRes.error || 'Failed to fetch tasks from server');
      }
      const remoteTasks = remoteRes.data;
      const remoteMap = new Map<string, Task>(remoteTasks.map(t => [t.id, t]));

      // 4. Load local tasks
      const localTasks = await AppStorage.getTasks();
      const updatedLocalTasks: Task[] = [];
      const localMap = new Map<string, Task>(localTasks.map(t => [t.id, t]));

      // Push pending or compare local with remote (Last-Write-Wins)
      for (const localTask of localTasks) {
        const remoteTask = remoteMap.get(localTask.id);

        if (localTask.syncStatus === 'PENDING' || localTask.syncStatus === 'FAILED') {
          if (!remoteTask) {
            // Task only exists locally: POST to server
            const createRes = await TaskApi.createTask({
              ...localTask,
              syncStatus: 'SYNCED',
            });
            if (createRes.success) {
              updatedLocalTasks.push({ ...localTask, syncStatus: 'SYNCED' });
              pushedCount++;
            } else {
              updatedLocalTasks.push({ ...localTask, syncStatus: 'FAILED' });
              failedCount++;
            }
          } else {
            // Task exists on both: Last-Write-Wins by updatedAt
            const localUpdatedTime = new Date(localTask.updatedAt).getTime();
            const remoteUpdatedTime = new Date(remoteTask.updatedAt).getTime();

            if (localUpdatedTime >= remoteUpdatedTime) {
              // Local is newer or equal: PUT to server
              const updateRes = await TaskApi.updateTask({
                ...localTask,
                syncStatus: 'SYNCED',
              });
              if (updateRes.success) {
                updatedLocalTasks.push({ ...localTask, syncStatus: 'SYNCED' });
                pushedCount++;
              } else {
                updatedLocalTasks.push({ ...localTask, syncStatus: 'FAILED' });
                failedCount++;
              }
            } else {
              // Remote is newer: update local task
              updatedLocalTasks.push({
                ...remoteTask,
                syncStatus: 'SYNCED',
              });
              pulledCount++;
            }
          }
        } else {
          // Local is already SYNCED: check if remote was updated
          if (remoteTask) {
            const localUpdatedTime = new Date(localTask.updatedAt).getTime();
            const remoteUpdatedTime = new Date(remoteTask.updatedAt).getTime();

            if (remoteUpdatedTime > localUpdatedTime) {
              updatedLocalTasks.push({ ...remoteTask, syncStatus: 'SYNCED' });
              pulledCount++;
            } else {
              updatedLocalTasks.push(localTask);
            }
          } else {
            // Remote was deleted elsewhere? Retain or re-create based on policy
            updatedLocalTasks.push(localTask);
          }
        }
      }

      // 5. Check for new remote tasks that don't exist locally
      const currentDeletedQueue = await AppStorage.getDeletedQueue();
      for (const remoteTask of remoteTasks) {
        if (!localMap.has(remoteTask.id) && !currentDeletedQueue.includes(remoteTask.id)) {
          updatedLocalTasks.push({
            ...remoteTask,
            syncStatus: 'SYNCED',
          });
          pulledCount++;
        }
      }

      // 6. Save merged tasks
      await AppStorage.saveTasks(updatedLocalTasks);

      const summary = `Sync completed: ${pushedCount} pushed, ${pulledCount} pulled, ${deletedCount} deleted, ${failedCount} failed.`;
      await HistoryService.logEvent(
        'system',
        failedCount > 0 ? 'SYNC_FAILED' : 'SYNC_COMPLETED',
        summary
      );

      return {
        success: failedCount === 0,
        pushedCount,
        pulledCount,
        deletedCount,
        failedCount,
        message: summary,
      };
    } catch (error: any) {
      const errMsg = error.message || 'Unknown sync error occurred.';
      await HistoryService.logEvent('system', 'SYNC_FAILED', `Sync failed: ${errMsg}`);
      return {
        success: false,
        pushedCount,
        pulledCount,
        deletedCount,
        failedCount,
        message: errMsg,
      };
    } finally {
      this.isSyncing = false;
    }
  }
}
