import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import MapView, { Marker, Callout, Region } from 'react-native-maps';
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
  const mapRef = useRef<MapView | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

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

  // Determine initial region
  const defaultRegion: Region = {
    latitude: validTasks.length > 0 ? validTasks[0].latitude : 55.7558,
    longitude: validTasks.length > 0 ? validTasks[0].longitude : 37.6173,
    latitudeDelta: 0.08,
    longitudeDelta: 0.08,
  };

  const getMarkerPinColor = (status: Task['status']) => {
    switch (status) {
      case 'NEW':
        return colors.statusNew;
      case 'IN_PROGRESS':
        return colors.statusInProgress;
      case 'COMPLETED':
        return colors.statusCompleted;
      case 'CANCELLED':
        return colors.statusCancelled;
      default:
        return colors.primary;
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={defaultRegion}
        showsUserLocation
        showsMyLocationButton
      >
        {validTasks.map(task => (
          <Marker
            key={task.id}
            coordinate={{ latitude: task.latitude, longitude: task.longitude }}
            pinColor={getMarkerPinColor(task.status)}
            onPress={() => setSelectedTask(task)}
          >
            <Callout tooltip onPress={() => onSelectTask(task.id)}>
              <View
                style={[
                  styles.calloutCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text
                  style={[styles.calloutTitle, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {task.title}
                </Text>
                <Text
                  style={[styles.calloutLocation, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  📍 {task.location}
                </Text>
                <Text
                  style={[styles.calloutDate, { color: colors.textMuted }]}
                  numberOfLines={1}
                >
                  🕒 {formatDateTime(task.dueDate)}
                </Text>
                <Text style={[styles.calloutTap, { color: colors.primary }]}>
                  Tap to view details →
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      {/* Floating Bottom Card for selected marker */}
      {selectedTask ? (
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
                {selectedTask.title}
              </Text>
              <Text
                style={[styles.floatingLocation, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {selectedTask.location}
              </Text>
            </View>
            <StatusBadge status={selectedTask.status} />
            <TouchableOpacity
              onPress={() => setSelectedTask(null)}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <View style={styles.floatingFooter}>
            <Text style={[styles.floatingDeadline, { color: colors.textMuted }]}>
              Due: {formatDateTime(selectedTask.dueDate)}
            </Text>
            <TouchableOpacity
              style={[styles.detailsBtn, { backgroundColor: colors.primary }]}
              onPress={() => onSelectTask(selectedTask.id)}
            >
              <Text style={styles.detailsBtnText}>View Details</Text>
              <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* Indicator overlay showing count of mapped tasks */}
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
  map: {
    width: Dimensions.get('window').width,
    height: '100%',
  },
  calloutCard: {
    width: 220,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  calloutTitle: {
    fontSize: fontSizes.subhead,
    fontWeight: fontWeights.bold,
    marginBottom: 2,
  },
  calloutLocation: {
    fontSize: fontSizes.caption,
    marginBottom: 2,
  },
  calloutDate: {
    fontSize: fontSizes.caption,
    marginBottom: 4,
  },
  calloutTap: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.bold,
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
  closeBtn: {
    padding: 4,
    marginLeft: spacing.xs,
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
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    elevation: 3,
  },
  counterText: {
    fontSize: fontSizes.footnote,
    fontWeight: fontWeights.semibold,
    marginLeft: 4,
  },
});
