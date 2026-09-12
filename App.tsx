import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from './src/state/ThemeContext';
import { HistoryProvider } from './src/state/HistoryContext';
import { TaskProvider } from './src/state/TaskContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { NotificationService } from './src/notifications/notificationService';

function AppRoot() {
  const { isDark } = useTheme();

  useEffect(() => {
    // Initialize notifications and channels
    NotificationService.init().catch(err => {
      console.warn('Failed to initialize notifications:', err);
    });
  }, []);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AppNavigator />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <HistoryProvider>
          <TaskProvider>
            <AppRoot />
          </TaskProvider>
        </HistoryProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

