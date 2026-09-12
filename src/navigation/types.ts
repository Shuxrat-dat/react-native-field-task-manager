import { NavigatorScreenParams } from '@react-navigation/native';

export type TaskStackParamList = {
  TaskList: undefined;
  TaskDetails: { taskId: string };
  CreateTask: undefined;
  EditTask: { taskId: string };
};

export type BottomTabParamList = {
  TasksTab: NavigatorScreenParams<TaskStackParamList>;
  MapTab: undefined;
  HistoryTab: undefined;
  SettingsTab: undefined;
};
