import { ApiClient } from './client';
import { Task } from '../types/task';

export class TaskApi {
  static async getTasks(): Promise<{ success: boolean; data: Task[]; error?: string }> {
    const res = await ApiClient.get<Task[]>('/tasks');
    if (res.ok && res.data) {
      return { success: true, data: res.data };
    }
    return { success: false, data: [], error: res.error };
  }

  static async getTaskById(id: string): Promise<{ success: boolean; data?: Task; error?: string }> {
    const res = await ApiClient.get<Task>(`/tasks/${id}`);
    if (res.ok && res.data) {
      return { success: true, data: res.data };
    }
    return { success: false, error: res.error };
  }

  static async createTask(task: Task): Promise<{ success: boolean; data?: Task; error?: string }> {
    const res = await ApiClient.post<Task>('/tasks', task);
    if (res.ok && res.data) {
      return { success: true, data: res.data };
    }
    return { success: false, error: res.error };
  }

  static async updateTask(task: Task): Promise<{ success: boolean; data?: Task; error?: string }> {
    const res = await ApiClient.put<Task>(`/tasks/${task.id}`, task);
    if (res.ok && res.data) {
      return { success: true, data: res.data };
    }
    return { success: false, error: res.error };
  }

  static async deleteTask(id: string): Promise<{ success: boolean; error?: string }> {
    const res = await ApiClient.delete(`/tasks/${id}`);
    return { success: res.ok, error: res.error };
  }
}
