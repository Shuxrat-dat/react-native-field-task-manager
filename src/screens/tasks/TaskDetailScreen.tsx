import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TaskStackParamList } from '../../navigation/types';
import { useTasks } from '../../state/TaskContext';
import { useTheme } from '../../state/ThemeContext';
import { useHistory } from '../../state/HistoryContext';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SyncBadge } from '../../components/common/SyncBadge';
import { TaskStatusPicker } from '../../components/tasks/TaskStatusPicker';
import { AttachmentPicker } from '../../components/tasks/AttachmentPicker';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { formatDateTime, isOverdue, formatRelativeTime } from '../../utils/dateUtils';
import { HistoryItem } from '../../types/history';
import { borderRadius, fontSizes, fontWeights, spacing } from '../../theme';

type Props = NativeStackScreenProps<TaskStackParamList, 'TaskDetails'>;

export const TaskDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { taskId } = route.params;
  const { getTaskById, changeStatus, deleteTask, addAttachment, removeAttachment } = useTasks();
  const { getTaskHistory } = useHistory();
  const { colors } = useTheme();

  const [taskHistory, setTaskHistory] = useState<HistoryItem[]>([]);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  const task = getTaskById(taskId);

  useEffect(() => {
    if (taskId) {
      getTaskHistory(taskId).then(setTaskHistory);
    }
  }, [taskId, getTaskHistory, task]);

  if (!task) {
    return (
      <ScreenContainer>
        <View style={styles.notFoundContainer}>
          <Ionicons name="alert-circle-outline" size={54} color={colors.textMuted} />
          <Text style={[styles.notFoundTitle, { color: colors.textPrimary }]}>
            Task Not Found
          </Text>
          <Text style={[styles.notFoundSub, { color: colors.textSecondary }]}>
            This task may have been deleted.
          </Text>
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: colors.primary }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  const overdue = isOverdue(task.dueDate, task.status);

  const handleStatusChange = async (newStatus: any) => {
    setStatusLoading(true);
    try {
      await changeStatus(task.id, newStatus);
      const updatedHistory = await getTaskHistory(task.id);
      setTaskHistory(updatedHistory);
    } catch {
      Alert.alert('Error', 'Failed to update status.');
    } finally {
      setStatusLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleteConfirmVisible(false);
    const res = await deleteTask(task.id);
    if (res.success) {
      navigation.goBack();
    } else {
      Alert.alert('Error', res.error || 'Failed to delete task.');
    }
  };

  return (
    <ScreenContainer>
      {/* Top Navigation Bar */}
      <View style={[styles.navBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.navAction}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.navActionsRight}>
          <TouchableOpacity
            onPress={() => navigation.navigate('EditTask', { taskId: task.id })}
            style={[styles.actionBtn, { backgroundColor: colors.surface }]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="create-outline" size={20} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setDeleteConfirmVisible(true)}
            style={[styles.actionBtn, { backgroundColor: colors.dangerLight, marginLeft: spacing.xs }]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Main Details Card */}
        <View style={[styles.mainCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.statusRow}>
            <StatusBadge status={task.status} size="medium" />
            <SyncBadge status={task.syncStatus} />
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {task.title}
          </Text>

          {/* Location & Coordinates */}
          <View style={styles.infoRow}>
            <Ionicons name="location" size={18} color={colors.primary} style={styles.infoIcon} />
            <View style={styles.infoTextContainer}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Location</Text>
              <Text style={[styles.infoValue, { color: colors.textPrimary }]}>{task.location}</Text>
              <Text style={[styles.coordsText, { color: colors.textMuted }]}>
                {task.latitude.toFixed(6)}, {task.longitude.toFixed(6)}
              </Text>
            </View>
          </View>

          {/* Deadline */}
          <View style={styles.infoRow}>
            <Ionicons
              name="calendar"
              size={18}
              color={overdue ? colors.danger : colors.primary}
              style={styles.infoIcon}
            />
            <View style={styles.infoTextContainer}>
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Deadline</Text>
              <Text
                style={[
                  styles.infoValue,
                  {
                    color: overdue ? colors.danger : colors.textPrimary,
                    fontWeight: overdue ? fontWeights.bold : fontWeights.medium,
                  },
                ]}
              >
                {formatDateTime(task.dueDate)}
                {overdue ? ' (Overdue)' : ''}
              </Text>
            </View>
          </View>
        </View>

        {/* Status Transition Picker */}
        <TaskStatusPicker
          currentStatus={task.status}
          onStatusChange={handleStatusChange}
          loading={statusLoading}
        />

        {/* Description Card */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Description
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {task.description}
          </Text>
        </View>

        {/* Attachments Section */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <AttachmentPicker
            attachments={task.attachments || []}
            onAddAttachment={att => addAttachment(task.id, att)}
            onRemoveAttachment={attId => removeAttachment(task.id, attId)}
            editable={true}
          />
        </View>

        {/* Task History Timeline */}
        <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.historyHeader}>
            <Ionicons name="time-outline" size={20} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginLeft: spacing.xs, marginBottom: 0 }]}>
              Task History
            </Text>
          </View>

          {taskHistory.length > 0 ? (
            <View style={styles.timeline}>
              {taskHistory.map((item, index) => (
                <View key={item.id} style={styles.timelineItem}>
                  <View style={styles.timelinePoint}>
                    <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                    {index < taskHistory.length - 1 ? (
                      <View style={[styles.line, { backgroundColor: colors.border }]} />
                    ) : null}
                  </View>

                  <View style={styles.timelineContent}>
                    <Text style={[styles.historyAction, { color: colors.textPrimary }]}>
                      {item.actionType.replace(/_/g, ' ')}
                    </Text>
                    <Text style={[styles.historyDesc, { color: colors.textSecondary }]}>
                      {item.description}
                    </Text>
                    <Text style={[styles.historyTime, { color: colors.textMuted }]}>
                      {formatRelativeTime(item.timestamp)} ({formatDateTime(item.timestamp)})
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={[styles.noHistory, { color: colors.textMuted }]}>
              No specific events recorded yet.
            </Text>
          )}
        </View>
      </ScrollView>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        visible={deleteConfirmVisible}
        title="Delete Task"
        message={`Are you sure you want to permanently delete "${task.title}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        isDestructive={true}
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirmVisible(false)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 0.5,
  },
  navAction: {
    padding: spacing.xs,
  },
  navActionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  mainCard: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: fontSizes.title2,
    fontWeight: fontWeights.bold,
    marginBottom: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  infoIcon: {
    marginTop: 2,
    marginRight: spacing.sm,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.semibold,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: fontSizes.body,
    marginTop: 2,
  },
  coordsText: {
    fontSize: fontSizes.footnote,
    marginTop: 2,
  },
  sectionCard: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSizes.headline,
    fontWeight: fontWeights.bold,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: fontSizes.body,
    lineHeight: 22,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  timeline: {
    paddingLeft: spacing.xs,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  timelinePoint: {
    alignItems: 'center',
    width: 20,
    marginRight: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  line: {
    width: 2,
    flex: 1,
    marginTop: 2,
  },
  timelineContent: {
    flex: 1,
  },
  historyAction: {
    fontSize: fontSizes.subhead,
    fontWeight: fontWeights.bold,
  },
  historyDesc: {
    fontSize: fontSizes.footnote,
    marginTop: 2,
  },
  historyTime: {
    fontSize: fontSizes.caption,
    marginTop: 2,
  },
  noHistory: {
    fontSize: fontSizes.footnote,
    fontStyle: 'italic',
  },
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  notFoundTitle: {
    fontSize: fontSizes.title2,
    fontWeight: fontWeights.bold,
    marginTop: spacing.md,
  },
  notFoundSub: {
    fontSize: fontSizes.body,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  backBtn: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontWeight: fontWeights.bold,
  },
});
