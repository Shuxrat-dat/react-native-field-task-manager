import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useTasks } from '../../state/TaskContext';
import { useTheme } from '../../state/ThemeContext';
import { fontSizes, fontWeights, spacing } from '../../theme';

export const OfflineBanner: React.FC = () => {
  const { isConnected } = useNetworkStatus();
  const { tasks, isSyncing, synchronize } = useTasks();
  const { colors } = useTheme();

  const pendingCount = tasks.filter(t => t.syncStatus === 'PENDING').length;
  const failedCount = tasks.filter(t => t.syncStatus === 'FAILED').length;

  if (isConnected && pendingCount === 0 && failedCount === 0) {
    return null;
  }

  if (!isConnected) {
    return (
      <View style={[styles.banner, { backgroundColor: colors.danger }]}>
        <Ionicons name="cloud-offline" size={16} color="#FFFFFF" style={styles.icon} />
        <Text style={styles.text}>Offline Mode — changes saved locally</Text>
      </View>
    );
  }

  if (failedCount > 0) {
    return (
      <TouchableOpacity
        style={[styles.banner, { backgroundColor: colors.warning }]}
        onPress={() => synchronize()}
        disabled={isSyncing}
        activeOpacity={0.8}
      >
        <Ionicons name="alert-circle" size={16} color="#FFFFFF" style={styles.icon} />
        <Text style={styles.text}>
          {failedCount} change{failedCount === 1 ? '' : 's'} failed to sync. Tap to retry.
        </Text>
      </TouchableOpacity>
    );
  }

  if (pendingCount > 0) {
    return (
      <TouchableOpacity
        style={[styles.banner, { backgroundColor: colors.primary }]}
        onPress={() => synchronize()}
        disabled={isSyncing}
        activeOpacity={0.8}
      >
        <Ionicons
          name={isSyncing ? 'sync' : 'cloud-upload'}
          size={16}
          color="#FFFFFF"
          style={styles.icon}
        />
        <Text style={styles.text}>
          {isSyncing
            ? 'Syncing changes...'
            : `${pendingCount} change${pendingCount === 1 ? '' : 's'} pending. Tap to sync.`}
        </Text>
      </TouchableOpacity>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
  },
  icon: {
    marginRight: spacing.xs,
  },
  text: {
    color: '#FFFFFF',
    fontSize: fontSizes.footnote,
    fontWeight: fontWeights.semibold,
  },
});
