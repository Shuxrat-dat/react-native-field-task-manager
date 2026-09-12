import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import {
  Task,
  TaskStatus,
  TaskFormData,
  TaskFilterOptions,
  Attachment,
} from '../types/task';
import { AppStorage } from '../storage/asyncStorage';
import { HistoryService } from '../services/historyService';
import { NotificationService } from '../notifications/notificationService';
import { SyncService, SyncResult } from '../services/syncService';
import { validateTaskForm } from '../utils/validation';
import { useHistory } from './HistoryContext';

interface TaskContextType {
  tasks: Task[];
  filteredTasks: Task[];
  isLoading: boolean;
  isSyncing: boolean;
  lastSyncResult: SyncResult | null;
  filterOptions: TaskFilterOptions;
  setFilterOptions: React.Dispatch<React.SetStateAction<TaskFilterOptions>>;
  resetFilter: () => void;
  getTaskById: (id: string) => Task | undefined;
  createTask: (data: TaskFormData) => Promise<{ success: boolean; task?: Task; errors?: any }>;
  updateTask: (id: string, data: Partial<TaskFormData>) => Promise<{ success: boolean; task?: Task; errors?: any }>;
  changeStatus: (id: string, newStatus: TaskStatus) => Promise<{ success: boolean; error?: string }>;
  deleteTask: (id: string) => Promise<{ success: boolean; error?: string }>;
  addAttachment: (taskId: string, attachment: Attachment) => Promise<boolean>;
  removeAttachment: (taskId: string, attachmentId: string) => Promise<boolean>;
  synchronize: () => Promise<SyncResult>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

const defaultFilterOptions: TaskFilterOptions = {
  status: 'ALL',
  searchQuery: '',
  sortField: 'createdAt',
  sortOrder: 'desc',
};

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState<SyncResult | null>(null);
  const [filterOptions, setFilterOptions] = useState<TaskFilterOptions>(defaultFilterOptions);

  const { reloadHistory } = useHistory();

  // Initial load from local storage
  const loadTasksFromStorage = useCallback(async () => {
    setIsLoading(true);
    try {
      const stored = await AppStorage.getTasks();
      setTasks(stored);
    } catch (error) {
      console.warn('[TaskContext] Error loading tasks:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasksFromStorage();
  }, [loadTasksFromStorage]);

  // Synchronize with mock REST server
  const synchronize = useCallback(async (): Promise<SyncResult> => {
    setIsSyncing(true);
    try {
      const result = await SyncService.synchronize();
      setLastSyncResult(result);
      // Reload tasks from storage since sync may have merged remote updates
      const updated = await AppStorage.getTasks();
      setTasks(updated);
      await reloadHistory();
      return result;
    } finally {
      setIsSyncing(false);
    }
  }, [reloadHistory]);

  // Background sync on startup
  useEffect(() => {
    // Attempt non-blocking initial sync shortly after launch
    const timer = setTimeout(() => {
      synchronize().catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [synchronize]);

  // Get single task by ID
  const getTaskById = useCallback(
    (id: string): Task | undefined => {
      return tasks.find(t => t.id === id);
    },
    [tasks]
  );

  // Create Task
  const createTask = async (
    data: TaskFormData
  ): Promise<{ success: boolean; task?: Task; errors?: any }> => {
    const validation = validateTaskForm(data);
    if (!validation.isValid) {
      return { success: false, errors: validation.errors };
    }

    const now = new Date().toISOString();
    const newTask: Task = {
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      title: data.title.trim(),
      description: data.description.trim(),
      dueDate: data.dueDate,
      location: data.location.trim(),
      latitude: typeof data.latitude === 'string' ? parseFloat(data.latitude) : data.latitude,
      longitude: typeof data.longitude === 'string' ? parseFloat(data.longitude) : data.longitude,
      attachments: data.attachments || [],
      status: 'NEW',
      createdAt: now,
      updatedAt: now,
      syncStatus: 'PENDING',
    };

    const updatedTasks = [newTask, ...tasks];
    setTasks(updatedTasks);
    await AppStorage.saveTasks(updatedTasks);

    // Record History Event
    await HistoryService.logEvent(
      newTask.id,
      'TASK_CREATED',
      `Task "${newTask.title}" created with due date ${new Date(newTask.dueDate).toLocaleString()}`,
      newTask.title
    );
    await reloadHistory();

    // Schedule 30-min Reminder Notification
    await NotificationService.scheduleTaskReminder(newTask);

    // Trigger async sync in background
    synchronize().catch(() => {});

    return { success: true, task: newTask };
  };

  // Update Task
  const updateTask = async (
    id: string,
    data: Partial<TaskFormData>
  ): Promise<{ success: boolean; task?: Task; errors?: any }> => {
    const existing = tasks.find(t => t.id === id);
    if (!existing) {
      return { success: false, errors: { general: 'Task not found' } };
    }

    const mergedData: TaskFormData = {
      title: data.title !== undefined ? data.title : existing.title,
      description: data.description !== undefined ? data.description : existing.description,
      dueDate: data.dueDate !== undefined ? data.dueDate : existing.dueDate,
      location: data.location !== undefined ? data.location : existing.location,
      latitude: data.latitude !== undefined ? data.latitude : existing.latitude,
      longitude: data.longitude !== undefined ? data.longitude : existing.longitude,
      attachments: data.attachments !== undefined ? data.attachments : existing.attachments,
    };

    const validation = validateTaskForm(mergedData);
    if (!validation.isValid) {
      return { success: false, errors: validation.errors };
    }

    const now = new Date().toISOString();
    const updatedTask: Task = {
      ...existing,
      title: mergedData.title.trim(),
      description: mergedData.description.trim(),
      dueDate: mergedData.dueDate,
      location: mergedData.location.trim(),
      latitude: typeof mergedData.latitude === 'string' ? parseFloat(mergedData.latitude) : mergedData.latitude,
      longitude: typeof mergedData.longitude === 'string' ? parseFloat(mergedData.longitude) : mergedData.longitude,
      attachments: mergedData.attachments,
      updatedAt: now,
      syncStatus: 'PENDING',
    };

    const updatedList = tasks.map(t => (t.id === id ? updatedTask : t));
    setTasks(updatedList);
    await AppStorage.saveTasks(updatedList);

    // Record History Event
    await HistoryService.logEvent(
      id,
      'TASK_EDITED',
      `Task "${updatedTask.title}" updated.`,
      updatedTask.title
    );
    await reloadHistory();

    // Reschedule notification if dueDate changed
    if (existing.dueDate !== updatedTask.dueDate) {
      await NotificationService.scheduleTaskReminder(updatedTask);
    }

    // Trigger async background sync
    synchronize().catch(() => {});

    return { success: true, task: updatedTask };
  };

  // Change Status
  const changeStatus = async (
    id: string,
    newStatus: TaskStatus
  ): Promise<{ success: boolean; error?: string }> => {
    const existing = tasks.find(t => t.id === id);
    if (!existing) {
      return { success: false, error: 'Task not found' };
    }

    if (existing.status === newStatus) {
      return { success: true };
    }

    const now = new Date().toISOString();
    const updatedTask: Task = {
      ...existing,
      status: newStatus,
      updatedAt: now,
      syncStatus: 'PENDING',
    };

    const updatedList = tasks.map(t => (t.id === id ? updatedTask : t));
    setTasks(updatedList);
    await AppStorage.saveTasks(updatedList);

    // Record History Event
    await HistoryService.logEvent(
      id,
      'STATUS_CHANGED',
      `Status changed from ${existing.status} to ${newStatus}`,
      existing.title
    );
    await reloadHistory();

    // Notification handling: if completed or cancelled, cancel notification
    if (newStatus === 'COMPLETED' || newStatus === 'CANCELLED') {
      await NotificationService.cancelTaskReminder(id);
    } else {
      await NotificationService.scheduleTaskReminder(updatedTask);
    }

    // Trigger async background sync
    synchronize().catch(() => {});

    return { success: true };
  };

  // Delete Task
  const deleteTask = async (id: string): Promise<{ success: boolean; error?: string }> => {
    const existing = tasks.find(t => t.id === id);
    if (!existing) {
      return { success: false, error: 'Task not found' };
    }

    // Cancel notification
    await NotificationService.cancelTaskReminder(id);

    // Queue for remote deletion
    await AppStorage.addToDeletedQueue(id);

    // Remove from local list
    const updatedList = tasks.filter(t => t.id !== id);
    setTasks(updatedList);
    await AppStorage.saveTasks(updatedList);

    // Record History Event
    await HistoryService.logEvent(
      id,
      'TASK_DELETED',
      `Task "${existing.title}" was deleted.`,
      existing.title
    );
    await reloadHistory();

    // Trigger sync to delete on remote server
    synchronize().catch(() => {});

    return { success: true };
  };

  // Add Attachment
  const addAttachment = async (taskId: string, attachment: Attachment): Promise<boolean> => {
    const existing = tasks.find(t => t.id === taskId);
    if (!existing) return false;

    const now = new Date().toISOString();
    const updatedTask: Task = {
      ...existing,
      attachments: [...existing.attachments, attachment],
      updatedAt: now,
      syncStatus: 'PENDING',
    };

    const updatedList = tasks.map(t => (t.id === taskId ? updatedTask : t));
    setTasks(updatedList);
    await AppStorage.saveTasks(updatedList);

    await HistoryService.logEvent(
      taskId,
      'ATTACHMENT_ADDED',
      `Photo "${attachment.fileName}" attached.`,
      existing.title
    );
    await reloadHistory();

    synchronize().catch(() => {});
    return true;
  };

  // Remove Attachment
  const removeAttachment = async (taskId: string, attachmentId: string): Promise<boolean> => {
    const existing = tasks.find(t => t.id === taskId);
    if (!existing) return false;

    const targetAtt = existing.attachments.find(a => a.id === attachmentId);
    const now = new Date().toISOString();
    const updatedTask: Task = {
      ...existing,
      attachments: existing.attachments.filter(a => a.id !== attachmentId),
      updatedAt: now,
      syncStatus: 'PENDING',
    };

    const updatedList = tasks.map(t => (t.id === taskId ? updatedTask : t));
    setTasks(updatedList);
    await AppStorage.saveTasks(updatedList);

    await HistoryService.logEvent(
      taskId,
      'ATTACHMENT_REMOVED',
      `Photo "${targetAtt?.fileName || attachmentId}" removed.`,
      existing.title
    );
    await reloadHistory();

    synchronize().catch(() => {});
    return true;
  };

  const resetFilter = () => {
    setFilterOptions(defaultFilterOptions);
  };

  // Filter & Sort Logic
  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    // Status filter
    if (filterOptions.status && filterOptions.status !== 'ALL') {
      result = result.filter(t => t.status === filterOptions.status);
    }

    // Search query filter (title, description, location)
    if (filterOptions.searchQuery && filterOptions.searchQuery.trim().length > 0) {
      const q = filterOptions.searchQuery.toLowerCase().trim();
      result = result.filter(
        t =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q)
      );
    }

    // Date range filter
    if (filterOptions.startDate) {
      const start = new Date(filterOptions.startDate).getTime();
      result = result.filter(t => new Date(t.dueDate).getTime() >= start);
    }
    if (filterOptions.endDate) {
      const end = new Date(filterOptions.endDate).getTime();
      result = result.filter(t => new Date(t.dueDate).getTime() <= end);
    }

    // Sorting
    const sortField = filterOptions.sortField || 'createdAt';
    const isAsc = filterOptions.sortOrder === 'asc';

    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'createdAt') {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortField === 'dueDate') {
        comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (sortField === 'status') {
        const orderMap: Record<TaskStatus, number> = {
          NEW: 1,
          IN_PROGRESS: 2,
          COMPLETED: 3,
          CANCELLED: 4,
        };
        comparison = orderMap[a.status] - orderMap[b.status];
      }
      return isAsc ? comparison : -comparison;
    });

    return result;
  }, [tasks, filterOptions]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        filteredTasks,
        isLoading,
        isSyncing,
        lastSyncResult,
        filterOptions,
        setFilterOptions,
        resetFilter,
        getTaskById,
        createTask,
        updateTask,
        changeStatus,
        deleteTask,
        addAttachment,
        removeAttachment,
        synchronize,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = (): TaskContextType => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
