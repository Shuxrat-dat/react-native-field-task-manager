import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TaskStatus } from '../../types/task';
import { useTheme } from '../../state/ThemeContext';
import { borderRadius, fontSizes, fontWeights, spacing } from '../../theme';

interface StatusBadgeProps {
  status: TaskStatus;
  size?: 'small' | 'medium';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'small' }) => {
  const { colors } = useTheme();

  const getConfig = () => {
    switch (status) {
      case 'NEW':
        return {
          label: 'New',
          color: colors.statusNew,
          bg: colors.statusNewBg,
          icon: 'flag-outline' as const,
        };
      case 'IN_PROGRESS':
        return {
          label: 'In Progress',
          color: colors.statusInProgress,
          bg: colors.statusInProgressBg,
          icon: 'time-outline' as const,
        };
      case 'COMPLETED':
        return {
          label: 'Completed',
          color: colors.statusCompleted,
          bg: colors.statusCompletedBg,
          icon: 'checkmark-circle-outline' as const,
        };
      case 'CANCELLED':
        return {
          label: 'Cancelled',
          color: colors.statusCancelled,
          bg: colors.statusCancelledBg,
          icon: 'close-circle-outline' as const,
        };
    }
  };

  const config = getConfig();
  const isSmall = size === 'small';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.bg,
          paddingVertical: isSmall ? 2 : spacing.xs,
          paddingHorizontal: isSmall ? spacing.xs + 2 : spacing.sm + 2,
        },
      ]}
    >
      <Ionicons
        name={config.icon}
        size={isSmall ? 11 : 14}
        color={config.color}
        style={styles.icon}
      />
      <Text
        style={[
          styles.text,
          {
            color: config.color,
            fontSize: isSmall ? fontSizes.caption : fontSizes.subhead,
          },
        ]}
      >
        {config.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontWeight: fontWeights.semibold,
  },
});
