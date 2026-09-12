import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SyncStatus } from '../../types/task';
import { useTheme } from '../../state/ThemeContext';
import { borderRadius, fontSizes, fontWeights, spacing } from '../../theme';

interface SyncBadgeProps {
  status: SyncStatus;
  showText?: boolean;
}

export const SyncBadge: React.FC<SyncBadgeProps> = ({ status, showText = true }) => {
  const { colors } = useTheme();

  const getConfig = () => {
    switch (status) {
      case 'SYNCED':
        return {
          label: 'Synced',
          color: colors.syncSynced,
          bg: colors.successLight,
          icon: 'cloud-done-outline' as const,
        };
      case 'PENDING':
        return {
          label: 'Pending Sync',
          color: colors.syncPending,
          bg: colors.warningLight,
          icon: 'cloud-upload-outline' as const,
        };
      case 'FAILED':
        return {
          label: 'Sync Failed',
          color: colors.syncFailed,
          bg: colors.dangerLight,
          icon: 'cloud-offline-outline' as const,
        };
    }
  };

  const config = getConfig();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: config.bg,
          paddingHorizontal: showText ? spacing.xs + 2 : 4,
          paddingVertical: 2,
        },
      ]}
    >
      <Ionicons name={config.icon} size={12} color={config.color} />
      {showText ? (
        <Text
          style={[
            styles.text,
            {
              color: config.color,
            },
          ]}
        >
          {config.label}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.medium,
    marginLeft: 3,
  },
});
