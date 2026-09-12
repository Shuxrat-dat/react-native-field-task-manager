export type ThemeMode = 'light' | 'dark' | 'system';

export interface ColorPalette {
  background: string;
  card: string;
  surface: string;
  surfaceSecondary: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderStrong: string;
  divider: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  primaryContrast: string;
  accent: string;
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  danger: string;
  dangerLight: string;
  info: string;
  infoLight: string;
  
  // Status specific
  statusNew: string;
  statusNewBg: string;
  statusInProgress: string;
  statusInProgressBg: string;
  statusCompleted: string;
  statusCompletedBg: string;
  statusCancelled: string;
  statusCancelledBg: string;

  // Sync specific
  syncSynced: string;
  syncPending: string;
  syncFailed: string;

  shadow: string;
}
