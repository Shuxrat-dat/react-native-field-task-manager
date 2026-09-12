export type TaskStatus = 'NEW' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type SyncStatus = 'SYNCED' | 'PENDING' | 'FAILED';

export interface Attachment {
  id: string;
  fileName: string;
  fileUri: string;
  fileSize?: number;
  mimeType?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // ISO 8601 string
  location: string;
  latitude: number;
  longitude: number;
  attachments: Attachment[];
  status: TaskStatus;
  createdAt: string; // ISO 8601 string
  updatedAt: string; // ISO 8601 string
  syncStatus: SyncStatus;
}

export type TaskSortField = 'createdAt' | 'dueDate' | 'status';
export type TaskSortOrder = 'asc' | 'desc';

export interface TaskFilterOptions {
  status?: TaskStatus | 'ALL';
  searchQuery?: string;
  startDate?: string;
  endDate?: string;
  sortField?: TaskSortField;
  sortOrder?: TaskSortOrder;
}

export interface TaskFormData {
  title: string;
  description: string;
  dueDate: string;
  location: string;
  latitude: number | string;
  longitude: number | string;
  attachments: Attachment[];
}

export interface TaskValidationError {
  title?: string;
  description?: string;
  dueDate?: string;
  location?: string;
  latitude?: string;
  longitude?: string;
}
