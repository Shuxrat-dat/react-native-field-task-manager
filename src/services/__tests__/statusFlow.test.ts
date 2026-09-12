import { Task, TaskStatus } from '../../types/task';

function updateTaskStatus(task: Task, newStatus: TaskStatus): Task {
  const allowedTransitions: Record<TaskStatus, TaskStatus[]> = {
    NEW: ['IN_PROGRESS', 'CANCELLED'],
    IN_PROGRESS: ['COMPLETED', 'CANCELLED', 'NEW'],
    COMPLETED: ['IN_PROGRESS'],
    CANCELLED: ['NEW', 'IN_PROGRESS'],
  };

  const allowed = allowedTransitions[task.status] || [];
  if (!allowed.includes(newStatus)) {
    throw new Error(`Invalid status transition from ${task.status} to ${newStatus}`);
  }

  return {
    ...task,
    status: newStatus,
    updatedAt: new Date().toISOString(),
    syncStatus: 'PENDING',
  };
}

describe('Task Status Workflow & Transitions', () => {
  const baseTask: Task = {
    id: 'test_task_1',
    title: 'Check Generator Oil Pressure',
    description: 'Verify oil pressure on Standby Generator 3.',
    dueDate: '2026-09-12T10:00:00.000Z',
    location: 'Generator Room',
    latitude: 55.75,
    longitude: 37.62,
    attachments: [],
    status: 'NEW',
    createdAt: '2026-09-01T08:00:00.000Z',
    updatedAt: '2026-09-01T08:00:00.000Z',
    syncStatus: 'SYNCED',
  };

  it('allows transition from NEW to IN_PROGRESS and marks PENDING', () => {
    const updated = updateTaskStatus(baseTask, 'IN_PROGRESS');
    expect(updated.status).toBe('IN_PROGRESS');
    expect(updated.syncStatus).toBe('PENDING');
    expect(new Date(updated.updatedAt).getTime()).toBeGreaterThanOrEqual(
      new Date(baseTask.updatedAt).getTime()
    );
  });

  it('allows transition from IN_PROGRESS to COMPLETED', () => {
    const inProg = { ...baseTask, status: 'IN_PROGRESS' as TaskStatus };
    const completed = updateTaskStatus(inProg, 'COMPLETED');
    expect(completed.status).toBe('COMPLETED');
    expect(completed.syncStatus).toBe('PENDING');
  });

  it('allows transition from IN_PROGRESS to CANCELLED', () => {
    const inProg = { ...baseTask, status: 'IN_PROGRESS' as TaskStatus };
    const cancelled = updateTaskStatus(inProg, 'CANCELLED');
    expect(cancelled.status).toBe('CANCELLED');
  });

  it('allows re-opening COMPLETED task back to IN_PROGRESS', () => {
    const completed = { ...baseTask, status: 'COMPLETED' as TaskStatus };
    const reopened = updateTaskStatus(completed, 'IN_PROGRESS');
    expect(reopened.status).toBe('IN_PROGRESS');
  });

  it('rejects invalid direct transition from NEW to COMPLETED', () => {
    expect(() => {
      updateTaskStatus(baseTask, 'COMPLETED');
    }).toThrow('Invalid status transition from NEW to COMPLETED');
  });
});
