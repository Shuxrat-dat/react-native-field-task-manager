import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../state/ThemeContext';
import { useTasks } from '../../state/TaskContext';
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { AppButton } from '../../components/common/AppButton';
import { NotificationService } from '../../notifications/notificationService';
import { AppStorage } from '../../storage/asyncStorage';
import { ApiClient } from '../../api/client';
import { ThemeMode } from '../../types/theme';
import { borderRadius, fontSizes, fontWeights, spacing } from '../../theme';

export const SettingsScreen: React.FC = () => {
  const { mode, setMode, colors } = useTheme();
  const { isSyncing, synchronize, lastSyncResult } = useTasks();

  const [hasNotifPermission, setHasNotifPermission] = useState<boolean | null>(null);
  const [demoScheduling, setDemoScheduling] = useState(false);
  const [serverUrl, setServerUrl] = useState('http://10.0.2.2:3000');
  const [isTestingServer, setIsTestingServer] = useState(false);
  const [serverHealthStatus, setServerHealthStatus] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const permitted = await NotificationService.checkPermissions();
      setHasNotifPermission(permitted);
      const storedUrl = await AppStorage.getServerUrl();
      setServerUrl(storedUrl);
    })();
  }, []);

  const handleModeSelect = async (newMode: ThemeMode) => {
    await setMode(newMode);
  };

  const handleRequestNotifPermission = async () => {
    const granted = await NotificationService.requestPermissions();
    setHasNotifPermission(granted);
    Alert.alert(
      granted ? 'Permission Granted' : 'Permission Denied',
      granted
        ? 'Push notifications are now enabled for task deadlines.'
        : 'Please enable notifications in device settings to receive task reminders.'
    );
  };

  const handleDemoNotification = async () => {
    setDemoScheduling(true);
    const res = await NotificationService.scheduleDemoNotification(30);
    setDemoScheduling(false);
    Alert.alert(
      res.success ? 'Notification Scheduled' : 'Notification Error',
      res.message
    );
  };

  const handleSaveServerUrl = async () => {
    await AppStorage.saveServerUrl(serverUrl.trim());
    Alert.alert('Saved', 'Mock REST server URL updated.');
  };

  const handleTestServerConnection = async () => {
    setIsTestingServer(true);
    setServerHealthStatus(null);
    try {
      await AppStorage.saveServerUrl(serverUrl.trim());
      const isHealthy = await ApiClient.checkHealth();
      setServerHealthStatus(isHealthy ? 'Connected (200 OK)' : 'Unreachable');
    } catch {
      setServerHealthStatus('Connection Failed');
    } finally {
      setIsTestingServer(false);
    }
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Settings & About
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Preferences, mock server sync & diagnostics
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Section: Appearance / Theme */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="color-palette-outline" size={20} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Theme
            </Text>
          </View>

          <View style={styles.themeRow}>
            {[
              { label: 'Light', value: 'light' as ThemeMode, icon: 'sunny-outline' as const },
              { label: 'Dark', value: 'dark' as ThemeMode, icon: 'moon-outline' as const },
              { label: 'System', value: 'system' as ThemeMode, icon: 'phone-portrait-outline' as const },
            ].map(item => {
              const isSelected = mode === item.value;
              return (
                <TouchableOpacity
                  key={item.value}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: isSelected ? colors.primaryLight : colors.surface,
                      borderColor: isSelected ? colors.primary : 'transparent',
                    },
                  ]}
                  onPress={() => handleModeSelect(item.value)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={item.icon}
                    size={18}
                    color={isSelected ? colors.primary : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.themeText,
                      {
                        color: isSelected ? colors.primary : colors.textSecondary,
                        fontWeight: isSelected ? fontWeights.bold : fontWeights.medium,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Section: Push Notifications & Demo Mode */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="notifications-outline" size={20} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Notifications
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={[styles.statusLabel, { color: colors.textSecondary }]}>
              Permission Status:
            </Text>
            <Text
              style={[
                styles.statusValue,
                { color: hasNotifPermission ? colors.success : colors.danger },
              ]}
            >
              {hasNotifPermission ? 'Granted' : 'Not Granted / Unknown'}
            </Text>
          </View>

          <View style={styles.buttonRow}>
            <AppButton
              title="Request Permission"
              variant="outline"
              size="small"
              onPress={handleRequestNotifPermission}
              style={{ flex: 1, marginRight: spacing.sm }}
            />
            <AppButton
              title="Test Demo (30s)"
              variant="secondary"
              size="small"
              onPress={handleDemoNotification}
              loading={demoScheduling}
              style={{ flex: 1 }}
              icon={<Ionicons name="timer-outline" size={16} color={colors.textPrimary} />}
            />
          </View>
          <Text style={[styles.helperText, { color: colors.textMuted }]}>
            Tasks automatically schedule a reminder 30 minutes before due time. Demo mode triggers a test notification in 30 seconds for video proof.
          </Text>
        </View>

        {/* Section: Mock REST API & Sync */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="sync-outline" size={20} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              Mock REST Sync
            </Text>
          </View>

          <Text style={[styles.inputLabel, { color: colors.textPrimary }]}>
            Server URL
          </Text>
          <View style={styles.urlRow}>
            <TextInput
              value={serverUrl}
              onChangeText={setServerUrl}
              placeholder="http://10.0.2.2:3000"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.urlInput,
                {
                  backgroundColor: colors.surface,
                  color: colors.textPrimary,
                  borderColor: colors.border,
                },
              ]}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={[styles.saveUrlBtn, { backgroundColor: colors.primary }]}
              onPress={handleSaveServerUrl}
            >
              <Ionicons name="checkmark" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.buttonRow}>
            <AppButton
              title="Ping Server"
              variant="outline"
              size="small"
              onPress={handleTestServerConnection}
              loading={isTestingServer}
              style={{ flex: 1, marginRight: spacing.sm }}
            />
            <AppButton
              title="Sync Now"
              variant="primary"
              size="small"
              onPress={() => synchronize()}
              loading={isSyncing}
              style={{ flex: 1 }}
              icon={<Ionicons name="sync" size={16} color="#FFFFFF" />}
            />
          </View>

          {serverHealthStatus ? (
            <Text
              style={[
                styles.healthStatusText,
                {
                  color: serverHealthStatus.includes('200')
                    ? colors.success
                    : colors.danger,
                },
              ]}
            >
              Health Check: {serverHealthStatus}
            </Text>
          ) : null}

          {lastSyncResult ? (
            <View style={[styles.lastSyncBox, { backgroundColor: colors.surface }]}>
              <Text style={[styles.lastSyncTitle, { color: colors.textPrimary }]}>
                Last Sync Result:
              </Text>
              <Text style={[styles.lastSyncDesc, { color: colors.textSecondary }]}>
                {lastSyncResult.message}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Section: About & Candidate Code (CRITICAL REQUIREMENT) */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
              About Application
            </Text>
          </View>

          <View style={styles.aboutRow}>
            <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>
              Application:
            </Text>
            <Text style={[styles.aboutVal, { color: colors.textPrimary }]}>
              Field Task Manager Mobile
            </Text>
          </View>

          <View style={styles.aboutRow}>
            <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>
              Version:
            </Text>
            <Text style={[styles.aboutVal, { color: colors.textPrimary }]}>
              1.0.0 (Production Release)
            </Text>
          </View>

          <View style={styles.aboutRow}>
            <Text style={[styles.aboutLabel, { color: colors.textSecondary }]}>
              Architecture:
            </Text>
            <Text style={[styles.aboutVal, { color: colors.textPrimary }]}>
              Offline-First / TypeScript / Last-Write-Wins
            </Text>
          </View>

          {/* Candidate Code Box */}
          <View
            style={[
              styles.candidateBox,
              {
                backgroundColor: colors.primaryLight,
                borderColor: colors.primary,
              },
            ]}
          >
            <Text style={[styles.candidateLabel, { color: colors.primary }]}>
              CANDIDATE CODE
            </Text>
            <Text style={[styles.candidateCode, { color: colors.primaryDark }]}>
              SA-RN-4837
            </Text>
          </View>
        </View>
      </ScrollView>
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
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  card: {
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: fontSizes.headline,
    fontWeight: fontWeights.bold,
    marginLeft: spacing.xs,
  },
  themeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
  },
  themeText: {
    fontSize: fontSizes.subhead,
    marginLeft: spacing.xs,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statusLabel: {
    fontSize: fontSizes.body,
  },
  statusValue: {
    fontSize: fontSizes.body,
    fontWeight: fontWeights.bold,
  },
  buttonRow: {
    flexDirection: 'row',
    marginVertical: spacing.xs,
  },
  helperText: {
    fontSize: fontSizes.footnote,
    marginTop: spacing.xs,
    lineHeight: 18,
  },
  inputLabel: {
    fontSize: fontSizes.subhead,
    fontWeight: fontWeights.semibold,
    marginBottom: spacing.xxs,
  },
  urlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  urlInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSizes.body,
    marginRight: spacing.xs,
  },
  saveUrlBtn: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  healthStatusText: {
    fontSize: fontSizes.footnote,
    fontWeight: fontWeights.semibold,
    marginTop: spacing.xs,
  },
  lastSyncBox: {
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginTop: spacing.sm,
  },
  lastSyncTitle: {
    fontSize: fontSizes.footnote,
    fontWeight: fontWeights.bold,
    marginBottom: 2,
  },
  lastSyncDesc: {
    fontSize: fontSizes.caption,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  aboutLabel: {
    fontSize: fontSizes.footnote,
  },
  aboutVal: {
    fontSize: fontSizes.footnote,
    fontWeight: fontWeights.semibold,
  },
  candidateBox: {
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  candidateLabel: {
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.bold,
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  candidateCode: {
    fontSize: fontSizes.title2,
    fontWeight: fontWeights.bold,
    letterSpacing: 1.5,
  },
});
