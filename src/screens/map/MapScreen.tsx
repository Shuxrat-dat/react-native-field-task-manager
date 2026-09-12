import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabParamList, TaskStackParamList } from '../../navigation/types';
import { useTasks } from '../../state/TaskContext';
import { useTheme } from '../../state/ThemeContext';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { TaskMapView } from '../../map/TaskMapView';
import { EmptyState } from '../../components/common/EmptyState';
import { fontSizes, fontWeights, spacing } from '../../theme';

type Props = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, 'MapTab'>,
  NativeStackScreenProps<TaskStackParamList>
>;

export const MapScreen: React.FC<Props> = ({ navigation }) => {
  const { tasks } = useTasks();
  const { colors } = useTheme();

  const handleSelectTask = (taskId: string) => {
    // Navigate into TaskStack's TaskDetails screen
    (navigation as any).navigate('TasksTab', {
      screen: 'TaskDetails',
      params: { taskId },
    });
  };

  return (
    <ScreenContainer showOfflineBanner={false}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Field Map
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Geographic task distribution
        </Text>
      </View>

      {tasks.length === 0 ? (
        <EmptyState
          icon="map-outline"
          title="No Tasks on Map"
          description="Create tasks with valid latitude and longitude coordinates to view them on the interactive map."
        />
      ) : (
        <TaskMapView tasks={tasks} onSelectTask={handleSelectTask} />
      )}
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
});
