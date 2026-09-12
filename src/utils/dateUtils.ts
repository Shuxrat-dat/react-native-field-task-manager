/**
 * Date and time helper utilities
 */

export function isValidDate(d: any): boolean {
  if (!d) return false;
  const date = new Date(d);
  return !isNaN(date.getTime());
}

export function formatDate(dateString: string): string {
  if (!isValidDate(dateString)) return 'Invalid Date';
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(dateString: string): string {
  if (!isValidDate(dateString)) return '';
  const date = new Date(dateString);
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateTime(dateString: string): string {
  if (!isValidDate(dateString)) return 'Invalid Date';
  const date = new Date(dateString);
  return `${formatDate(dateString)}, ${formatTime(dateString)}`;
}

export function formatRelativeTime(dateString: string): string {
  if (!isValidDate(dateString)) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHour / 24);

  if (diffSec < 45) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}

export function getMinutesUntilDue(dueDateString: string): number {
  if (!isValidDate(dueDateString)) return -1;
  const due = new Date(dueDateString).getTime();
  const now = Date.now();
  return Math.round((due - now) / (1000 * 60));
}

export function isOverdue(dueDateString: string, status?: string): boolean {
  if (status === 'COMPLETED' || status === 'CANCELLED') return false;
  if (!isValidDate(dueDateString)) return false;
  return new Date(dueDateString).getTime() < Date.now();
}
