import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TaskStatus } from '../../types/task';
import { useTheme } from '../../state/ThemeContext';
import { borderRadius, fontSizes, fontWeights, spacing } from '../../theme';

interface TaskStatusPickerProps {
  currentStatus: TaskStatus;
  onStatusChange: (newStatus: TaskStatus) => void;
  loading?: boolean;
}

export const TaskStatusPicker: React.FC<TaskStatusPickerProps> = ({
  currentStatus,
  onStatusChange,
  loading = false,
}) => {
  const { colors } = useTheme();

  // Get available transitions based on current status
  const getTransitions = (): {
    targetStatus: TaskStatus;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    bg: string;
  }[] => {
    switch (currentStatus) {
      case 'NEW':
        return [
          {
            targetStatus: 'IN_PROGRESS',
            label: 'Start Task',
            icon: 'play-circle-outline',
            color: colors.statusInProgress,
            bg: colors.statusInProgressBg,
          },
          {
            targetStatus: 'CANCELLED',
            label: 'Cancel Task',
            icon: 'close-circle-outline',
            color: colors.statusCancelled,
            bg: colors.statusCancelledBg,
          },
        ];
      case 'IN_PROGRESS':
        return [
          {
            targetStatus: 'COMPLETED',
            label: 'Complete Task',
            icon: 'checkmark-circle-outline',
            color: colors.statusCompleted,
            bg: colors.statusCompletedBg,
          },
          {
            targetStatus: 'CANCELLED',
            label: 'Cancel Task',
            icon: 'close-circle-outline',
            color: colors.statusCancelled,
            bg: colors.statusCancelledBg,
          },
        ];
      case 'COMPLETED':
        return [
          {
            targetStatus: 'IN_PROGRESS',
            label: 'Re-open Task',
            icon: 'refresh-circle-outline',
            color: colors.statusInProgress,
            bg: colors.statusInProgressBg,
          },
        ];
      case 'CANCELLED':
        return [
          {
            targetStatus: 'NEW',
            label: 'Reactivate Task',
            icon: 'refresh-circle-outline',
            color: colors.statusNew,
            bg: colors.statusNewBg,
          },
        ];
    }
  };

  const transitions = getTransitions();

  if (transitions.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.textSecondary }]}>
        Change Status
      </Text>
      <View style={styles.buttonRow}>
        {transitions.map(t => (
          <TouchableOpacity
            key={t.targetStatus}
            style={[
              styles.statusBtn,
              {
                backgroundColor: t.bg,
                borderColor: t.color,
              },
            ]}
            onPress={() => onStatusChange(t.targetStatus)}
            disabled={loading}
            activeOpacity={0.7}
          >
            <Ionicons name={t.icon} size={18} color={t.color} style={styles.btnIcon} />
            <Text style={[styles.btnText, { color: t.color }]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.md,
  },
  title: {
    fontSize: fontSizes.subhead,
    fontWeight: fontWeights.semibold,
    marginBottom: spacing.xs,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    minHeight: 44,
  },
  btnIcon: {
    marginRight: spacing.xs,
  },
  btnText: {
    fontSize: fontSizes.subhead,
    fontWeight: fontWeights.bold,
  },
});
