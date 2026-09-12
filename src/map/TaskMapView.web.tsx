import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../types/task';
import { useTheme } from '../state/ThemeContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatDateTime } from '../utils/dateUtils';
import { borderRadius, fontSizes, fontWeights, spacing } from '../theme';

interface TaskMapViewProps {
  tasks: Task[];
  onSelectTask: (taskId: string) => void;
}

export const TaskMapView: React.FC<TaskMapViewProps> = ({ tasks, onSelectTask }) => {
  const { colors } = useTheme();

  // Filter tasks that have valid coordinates
  const validTasks = tasks.filter(
    t =>
      typeof t.latitude === 'number' &&
      typeof t.longitude === 'number' &&
      !isNaN(t.latitude) &&
      !isNaN(t.longitude) &&
      t.latitude >= -90 &&
      t.latitude <= 90 &&
      t.longitude >= -180 &&
      t.longitude <= 180
  );

  const [selectedTask, setSelectedTask] = useState<Task | null>(
    validTasks.length > 0 ? validTasks[0] : null
  );

  const activeTask = selectedTask || (validTasks.length > 0 ? validTasks[0] : null);

  const mapSrc = activeTask
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${activeTask.longitude - 0.03}%2C${activeTask.latitude - 0.03}%2C${activeTask.longitude + 0.03}%2C${activeTask.latitude + 0.03}&layer=mapnik&marker=${activeTask.latitude}%2C${activeTask.longitude}`
    : 'https://www.openstreetmap.org/export/embed.html?bbox=37.5%2C55.7%2C37.7%2C55.8&layer=mapnik';

  return (
    <View style={styles.container}>
      {/* Interactive Web OpenStreetMap */}
      <View style={styles.mapFrame}>
        <iframe
          title="Field Tasks Map"
          src={mapSrc}
          style={{ width: '100%', height: '100%', border: 'none' }}
        />
      </View>

      {/* Task Location Chips Selector */}
      <View style={[styles.taskBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.taskBarTitle, { color: colors.textSecondary }]}>
          Mapped Tasks ({validTasks.length}):
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.taskChips}>
          {validTasks.map(t => {
            const isSelected = activeTask?.id === t.id;
            return (
              <TouchableOpacity
                key={t.id}
                onPress={() => setSelectedTask(t)}
                style={[
                  styles.taskChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surface,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="location"
                  size={14}
                  color={isSelected ? '#FFFFFF' : colors.primary}
                />
                <Text
                  style={[
                    styles.taskChipText,
                    { color: isSelected ? '#FFFFFF' : colors.textPrimary },
                  ]}
                  numberOfLines={1}
                >
                  {t.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Floating Bottom Card for selected marker */}
      {activeTask ? (
        <View
          style={[
            styles.floatingCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.floatingHeader}>
            <View style={styles.floatingTitleArea}>
              <Text
                style={[styles.floatingTitle, { color: colors.textPrimary }]}
                numberOfLines={1}
              >
                {activeTask.title}
              </Text>
              <Text
                style={[styles.floatingLocation, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                📍 {activeTask.location} ({activeTask.latitude.toFixed(4)}, {activeTask.longitude.toFixed(4)})
              </Text>
            </View>
            <StatusBadge status={activeTask.status} />
          </View>

          <View style={styles.floatingFooter}>
            <Text style={[styles.floatingDeadline, { color: colors.textMuted }]}>
              Due: {formatDateTime(activeTask.dueDate)}
            </Text>
            <TouchableOpacity
              style={[styles.detailsBtn, { backgroundColor: colors.primary }]}
              onPress={() => onSelectTask(activeTask.id)}
            >
              <Text style={styles.detailsBtnText}>View Details</Text>
              <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* Top Counter Badge */}
      <View
        style={[
          styles.counterBadge,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Ionicons name="location" size={16} color={colors.primary} />
        <Text style={[styles.counterText, { color: colors.textPrimary }]}>
          {validTasks.length} task{validTasks.length === 1 ? '' : 's'} on map
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  mapFrame: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  taskBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    zIndex: 10,
    elevation: 4,
  },
  taskBarTitle: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.semibold,
    marginBottom: 4,
  },
  taskChips: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  taskChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    marginRight: spacing.xs,
  },
  taskChipText: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.medium,
    marginLeft: 4,
    maxWidth: 160,
  },
  floatingCard: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 20,
  },
  floatingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  floatingTitleArea: {
    flex: 1,
    marginRight: spacing.xs,
  },
  floatingTitle: {
    fontSize: fontSizes.headline,
    fontWeight: fontWeights.bold,
  },
  floatingLocation: {
    fontSize: fontSizes.footnote,
    marginTop: 2,
  },
  floatingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xs,
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(150, 150, 150, 0.2)',
  },
  floatingDeadline: {
    fontSize: fontSizes.footnote,
  },
  detailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
  },
  detailsBtnText: {
    color: '#FFFFFF',
    fontSize: fontSizes.subhead,
    fontWeight: fontWeights.semibold,
    marginRight: 4,
  },
  counterBadge: {
    position: 'absolute',
    top: 52,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    elevation: 3,
    zIndex: 15,
  },
  counterText: {
    fontSize: fontSizes.footnote,
    fontWeight: fontWeights.semibold,
    marginLeft: 4,
  },
});
