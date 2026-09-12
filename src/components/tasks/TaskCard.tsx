import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../../types/task';
import { useTheme } from '../../state/ThemeContext';
import { StatusBadge } from '../common/StatusBadge';
import { SyncBadge } from '../common/SyncBadge';
import { formatDateTime, isOverdue } from '../../utils/dateUtils';
import { borderRadius, fontSizes, fontWeights, spacing } from '../../theme';

interface TaskCardProps {
  task: Task;
  onPress: () => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onPress }) => {
  const { colors } = useTheme();
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.shadow,
        },
      ]}
    >
      {/* Header: Title and Status Badge */}
      <View style={styles.header}>
        <View style={styles.titleArea}>
          <Text
            style={[styles.title, { color: colors.textPrimary }]}
            numberOfLines={1}
          >
            {task.title}
          </Text>
        </View>
        <StatusBadge status={task.status} />
      </View>

      {/* Description */}
      <Text
        style={[styles.description, { color: colors.textSecondary }]}
        numberOfLines={2}
      >
        {task.description}
      </Text>

      {/* Metadata: Location, Deadline, Attachments, Sync Status */}
      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Ionicons
            name="location-outline"
            size={14}
            color={colors.textMuted}
            style={styles.metaIcon}
          />
          <Text
            style={[styles.metaText, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {task.location}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.deadlineArea}>
          <Ionicons
            name="calendar-outline"
            size={14}
            color={overdue ? colors.danger : colors.textMuted}
            style={styles.metaIcon}
          />
          <Text
            style={[
              styles.deadlineText,
              {
                color: overdue ? colors.danger : colors.textSecondary,
                fontWeight: overdue ? fontWeights.bold : fontWeights.regular,
              },
            ]}
          >
            {formatDateTime(task.dueDate)}
            {overdue ? ' (Overdue)' : ''}
          </Text>
        </View>

        <View style={styles.footerRight}>
          {task.attachments && task.attachments.length > 0 ? (
            <View style={styles.attachmentBadge}>
              <Ionicons
                name="image-outline"
                size={13}
                color={colors.textMuted}
                style={styles.metaIcon}
              />
              <Text style={[styles.attachmentCount, { color: colors.textMuted }]}>
                {task.attachments.length}
              </Text>
            </View>
          ) : null}

          <SyncBadge status={task.syncStatus} showText={false} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  titleArea: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: fontSizes.headline,
    fontWeight: fontWeights.bold,
  },
  description: {
    fontSize: fontSizes.subhead,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  metaIcon: {
    marginRight: 4,
  },
  metaText: {
    fontSize: fontSizes.footnote,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.xs,
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(150, 150, 150, 0.15)',
    marginTop: spacing.xs,
  },
  deadlineArea: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deadlineText: {
    fontSize: fontSizes.caption,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attachmentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  attachmentCount: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.semibold,
  },
});
