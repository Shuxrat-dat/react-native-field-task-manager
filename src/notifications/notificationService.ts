import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Task } from '../types/task';
import { getMinutesUntilDue, isValidDate } from '../utils/dateUtils';

// Configure notification behavior when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export class NotificationService {
  private static isConfigured = false;

  static async init(): Promise<void> {
    if (this.isConfigured) return;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('task-reminders', {
        name: 'Task Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2563EB',
        sound: 'default',
      });

      await Notifications.setNotificationChannelAsync('demo-notifications', {
        name: 'Demo Notifications',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 200, 500],
        lightColor: '#16A34A',
        sound: 'default',
      });
    }

    this.isConfigured = true;
  }

  static async requestPermissions(): Promise<boolean> {
    try {
      await this.init();
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      return finalStatus === 'granted';
    } catch (error) {
      console.warn('[NotificationService] Error requesting permissions:', error);
      return false;
    }
  }

  static async checkPermissions(): Promise<boolean> {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status === 'granted';
    } catch {
      return false;
    }
  }

  /**
   * Schedule reminder 30 minutes before task due date.
   * If <= 30 mins remaining, schedule as fallback (e.g. in 5 seconds).
   */
  static async scheduleTaskReminder(task: Task): Promise<{
    success: boolean;
    notificationId?: string;
    isImmediateFallback?: boolean;
    message?: string;
  }> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return {
          success: false,
          message: 'Notification permission not granted. Reminder not scheduled.',
        };
      }

      // Cancel any existing notification for this task
      await this.cancelTaskReminder(task.id);

      // Skip if task is completed or cancelled
      if (task.status === 'COMPLETED' || task.status === 'CANCELLED') {
        return { success: true, message: 'No reminder needed for completed/cancelled task.' };
      }

      if (!isValidDate(task.dueDate)) {
        return { success: false, message: 'Invalid due date for task.' };
      }

      const minutesLeft = getMinutesUntilDue(task.dueDate);

      // If due date has already passed
      if (minutesLeft <= 0) {
        return {
          success: true,
          message: 'Task due date is in the past. No future reminder scheduled.',
        };
      }

      const thirtyMinsInMs = 30 * 60 * 1000;
      const dueTimestamp = new Date(task.dueDate).getTime();
      const reminderTimestamp = dueTimestamp - thirtyMinsInMs;
      const now = Date.now();

      if (reminderTimestamp > now) {
        // Normal schedule: exactly 30 minutes before due date
        const triggerDate = new Date(reminderTimestamp);
        const notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: `Task Due in 30 Minutes: ${task.title}`,
            body: `Location: ${task.location}. Please prepare to complete this task.`,
            data: { taskId: task.id, type: 'TASK_REMINDER' },
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: triggerDate,
            channelId: 'task-reminders',
          },
        });

        return {
          success: true,
          notificationId,
          isImmediateFallback: false,
          message: `Reminder scheduled for 30 minutes before deadline (${triggerDate.toLocaleTimeString()}).`,
        };
      } else {
        // Fallback: Less than 30 minutes remaining -> schedule shortly (5s) as fallback alert
        const notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: `Urgent Task Notice: ${task.title}`,
            body: `Task deadline is in ${minutesLeft} minute${minutesLeft === 1 ? '' : 's'} at ${task.location}!`,
            data: { taskId: task.id, type: 'TASK_URGENT' },
            sound: true,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: 5,
            channelId: 'task-reminders',
          },
        });

        return {
          success: true,
          notificationId,
          isImmediateFallback: true,
          message: `Due date is in less than 30 minutes! Immediate alert scheduled in 5 seconds.`,
        };
      }
    } catch (error) {
      console.warn('[NotificationService] Failed to schedule task reminder:', error);
      return {
        success: false,
        message: 'Failed to schedule notification due to system error.',
      };
    }
  }

  /**
   * Cancel any scheduled notification for a task
   */
  static async cancelTaskReminder(taskId: string): Promise<void> {
    try {
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      for (const notif of scheduled) {
        if (notif.content.data?.taskId === taskId) {
          await Notifications.cancelScheduledNotificationAsync(notif.identifier);
        }
      }
    } catch (error) {
      console.warn('[NotificationService] Failed to cancel task reminder:', error);
    }
  }

  /**
   * DEBUG / DEMO mode: trigger notification in 30 seconds for live demonstration
   */
  static async scheduleDemoNotification(seconds: number = 30): Promise<{
    success: boolean;
    notificationId?: string;
    message: string;
  }> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return {
          success: false,
          message: 'Permission denied. Please enable notifications in device settings.',
        };
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔔 Field Task Demo Notification',
          body: `This is a test notification scheduled ${seconds}s ago. Local notifications are fully operational!`,
          data: { type: 'DEMO' },
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: Math.max(1, seconds),
          channelId: 'demo-notifications',
        },
      });

      return {
        success: true,
        notificationId: id,
        message: `Demo notification scheduled to fire in ${seconds} seconds!`,
      };
    } catch (error) {
      console.warn('[NotificationService] Failed demo notification:', error);
      return {
        success: false,
        message: `Error scheduling demo notification: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }
}
