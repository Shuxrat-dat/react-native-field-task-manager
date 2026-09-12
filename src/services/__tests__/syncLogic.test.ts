import { Task } from '../../types/task';

// Pure function representation of the Last-Write-Wins merge logic in SyncService
function resolveLastWriteWins(local: Task, remote: Task): { winner: 'local' | 'remote'; resolved: Task } {
  const localTime = new Date(local.updatedAt).getTime();
  const remoteTime = new Date(remote.updatedAt).getTime();

  if (localTime >= remoteTime) {
    return {
      winner: 'local',
      resolved: { ...local, syncStatus: 'SYNCED' },
    };
  } else {
    return {
      winner: 'remote',
      resolved: { ...remote, syncStatus: 'SYNCED' },
    };
  }
}

describe('Sync Logic & Last-Write-Wins Resolution', () => {
  const localTask: Task = {
    id: 'task_sync_1',
    title: 'Local Modified Title',
    description: 'Local updated instructions',
    dueDate: '2026-09-12T15:00:00.000Z',
    location: 'Sector 5',
    latitude: 55.75,
    longitude: 37.62,
    attachments: [],
    status: 'IN_PROGRESS',
    createdAt: '2026-09-11T08:00:00.000Z',
    updatedAt: '2026-09-11T11:00:00.000Z', // Newer
    syncStatus: 'PENDING',
  };

  const remoteTask: Task = {
    id: 'task_sync_1',
    title: 'Remote Original Title',
    description: 'Remote instructions',
    dueDate: '2026-09-12T15:00:00.000Z',
    location: 'Sector 5',
    latitude: 55.75,
    longitude: 37.62,
    attachments: [],
    status: 'NEW',
    createdAt: '2026-09-11T08:00:00.000Z',
    updatedAt: '2026-09-11T09:00:00.000Z', // Older
    syncStatus: 'SYNCED',
  };

  it('selects local version when local updatedAt is newer than remote', () => {
    const { winner, resolved } = resolveLastWriteWins(localTask, remoteTask);
    expect(winner).toBe('local');
    expect(resolved.title).toBe('Local Modified Title');
    expect(resolved.status).toBe('IN_PROGRESS');
    expect(resolved.syncStatus).toBe('SYNCED');
  });

  it('selects remote version when remote updatedAt is newer than local', () => {
    const newerRemote: Task = {
      ...remoteTask,
      title: 'Server Admin Update',
      updatedAt: '2026-09-11T12:30:00.000Z', // Newer than local 11:00
    };

    const { winner, resolved } = resolveLastWriteWins(localTask, newerRemote);
    expect(winner).toBe('remote');
    expect(resolved.title).toBe('Server Admin Update');
    expect(resolved.syncStatus).toBe('SYNCED');
  });

  it('defaults to local if timestamps are identical', () => {
    const identicalTimestampRemote: Task = {
      ...remoteTask,
      updatedAt: localTask.updatedAt,
    };

    const { winner, resolved } = resolveLastWriteWins(localTask, identicalTimestampRemote);
    expect(winner).toBe('local');
    expect(resolved.syncStatus).toBe('SYNCED');
  });
});
