import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useHistory } from '../../state/HistoryContext';
import { useTheme } from '../../state/ThemeContext';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { EmptyState } from '../../components/common/EmptyState';
import { ActionType, HistoryItem } from '../../types/history';
import { formatDateTime, formatRelativeTime } from '../../utils/dateUtils';
import { borderRadius, fontSizes, fontWeights, spacing } from '../../theme';

export const HistoryScreen: React.FC = () => {
  const { history, isLoading, reloadHistory } = useHistory();
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await reloadHistory();
    setRefreshing(false);
  };

  const getActionConfig = (actionType: ActionType) => {
    switch (actionType) {
      case 'TASK_CREATED':
        return {
          icon: 'add-circle-outline' as const,
          color: colors.primary,
          bg: colors.primaryLight,
        };
      case 'TASK_EDITED':
        return {
          icon: 'create-outline' as const,
          color: colors.info,
          bg: colors.infoLight,
        };
      case 'STATUS_CHANGED':
        return {
          icon: 'swap-horizontal-outline' as const,
          color: colors.warning,
          bg: colors.warningLight,
        };
      case 'ATTACHMENT_ADDED':
        return {
          icon: 'image-outline' as const,
          color: colors.accent,
          bg: colors.surface,
        };
      case 'ATTACHMENT_REMOVED':
        return {
          icon: 'trash-outline' as const,
          color: colors.danger,
          bg: colors.dangerLight,
        };
      case 'TASK_DELETED':
        return {
          icon: 'trash-bin-outline' as const,
          color: colors.danger,
          bg: colors.dangerLight,
        };
      case 'SYNC_STARTED':
        return {
          icon: 'sync-outline' as const,
          color: colors.info,
          bg: colors.surface,
        };
      case 'SYNC_COMPLETED':
        return {
          icon: 'cloud-done-outline' as const,
          color: colors.success,
          bg: colors.successLight,
        };
      case 'SYNC_FAILED':
        return {
          icon: 'cloud-offline-outline' as const,
          color: colors.danger,
          bg: colors.dangerLight,
        };
      default:
        return {
          icon: 'information-circle-outline' as const,
          color: colors.primary,
          bg: colors.surface,
        };
    }
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Audit History
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Chronological record of all task activities and synchronizations
        </Text>
      </View>

      <FlatList
        data={history}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        renderItem={({ item, index }) => {
          const config = getActionConfig(item.actionType);
          return (
            <View style={styles.itemRow}>
              {/* Timeline Column */}
              <View style={styles.timelineCol}>
                <View
                  style={[
                    styles.iconCircle,
                    { backgroundColor: config.bg },
                  ]}
                >
                  <Ionicons name={config.icon} size={16} color={config.color} />
                </View>
                {index < history.length - 1 ? (
                  <View style={[styles.connector, { backgroundColor: colors.border }]} />
                ) : null}
              </View>

              {/* Event Card */}
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.cardHeader}>
                  <Text
                    style={[styles.actionType, { color: config.color }]}
                  >
                    {item.actionType.replace(/_/g, ' ')}
                  </Text>
                  <Text style={[styles.relativeTime, { color: colors.textMuted }]}>
                    {formatRelativeTime(item.timestamp)}
                  </Text>
                </View>

                {item.taskTitle ? (
                  <Text
                    style={[styles.taskTitle, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    Task: {item.taskTitle}
                  </Text>
                ) : null}

                <Text style={[styles.description, { color: colors.textSecondary }]}>
                  {item.description}
                </Text>

                <Text style={[styles.exactTime, { color: colors.textMuted }]}>
                  {formatDateTime(item.timestamp)}
                </Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon="time-outline"
              title="No history recorded"
              description="Actions performed on tasks and sync events will appear in this timeline."
            />
          ) : null
        }
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 0.5,
  },
  headerTitle: {
    fontSize: fontSizes.title1,
    fontWeight: fontWeights.bold,
  },
  headerSubtitle: {
    fontSize: fontSizes.footnote,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: 40,
  },
  itemRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  timelineCol: {
    alignItems: 'center',
    width: 32,
    marginRight: spacing.sm,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  connector: {
    width: 2,
    flex: 1,
    marginTop: 2,
  },
  card: {
    flex: 1,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  actionType: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.bold,
    textTransform: 'uppercase',
  },
  relativeTime: {
    fontSize: fontSizes.caption,
  },
  taskTitle: {
    fontSize: fontSizes.subhead,
    fontWeight: fontWeights.semibold,
    marginBottom: 2,
  },
  description: {
    fontSize: fontSizes.footnote,
    lineHeight: 18,
    marginBottom: 4,
  },
  exactTime: {
    fontSize: fontSizes.caption - 1,
  },
});
