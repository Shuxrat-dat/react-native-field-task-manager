export type ActionType =
  | 'TASK_CREATED'
  | 'TASK_EDITED'
  | 'STATUS_CHANGED'
  | 'ATTACHMENT_ADDED'
  | 'ATTACHMENT_REMOVED'
  | 'TASK_DELETED'
  | 'SYNC_STARTED'
  | 'SYNC_COMPLETED'
  | 'SYNC_FAILED';

export interface HistoryItem {
  id: string;
  taskId: string;
  taskTitle?: string;
  timestamp: string; // ISO 8601 string
  actionType: ActionType;
  description: string;
}
