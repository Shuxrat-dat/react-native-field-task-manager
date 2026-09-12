import React, { useState } from 'react';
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
import { ScreenContainer } from '../../components/common/ScreenContainer';
import { AppInput } from '../../components/common/AppInput';
import { AppButton } from '../../components/common/AppButton';
import { AttachmentPicker } from '../../components/tasks/AttachmentPicker';
import { TaskFormData, TaskValidationError, Attachment } from '../../types/task';
import { borderRadius, fontSizes, fontWeights, spacing } from '../../theme';

type Props = NativeStackScreenProps<TaskStackParamList, 'CreateTask'>;

export const CreateTaskScreen: React.FC<Props> = ({ navigation }) => {
  const { createTask } = useTasks();
  const { colors } = useTheme();

  // Initialize due date to 2 hours from now by default
  const defaultDueDate = new Date(Date.now() + 2 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 16); // "YYYY-MM-DDTHH:mm"

  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    description: '',
    dueDate: defaultDueDate,
    location: '',
    latitude: '55.7558',
    longitude: '37.6173',
    attachments: [],
  });

  const [errors, setErrors] = useState<TaskValidationError>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFieldChange = (field: keyof TaskFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for field once user starts typing
    if (errors[field as keyof TaskValidationError]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleAddAttachment = (attachment: Attachment) => {
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, attachment],
    }));
  };

  const handleRemoveAttachment = (id: string) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter(a => a.id !== id),
    }));
  };

  const handleSave = async () => {
    setIsSubmitting(true);

    // Ensure ISO date string format
    let isoDate = formData.dueDate;
    if (isoDate && !isoDate.endsWith('Z') && !isoDate.includes('+')) {
      const d = new Date(isoDate);
      if (!isNaN(d.getTime())) {
        isoDate = d.toISOString();
      }
    }

    const payload: TaskFormData = {
      ...formData,
      dueDate: isoDate,
    };

    const result = await createTask(payload);
    setIsSubmitting(false);

    if (result.success && result.task) {
      navigation.goBack();
    } else if (result.errors) {
      setErrors(result.errors);
      Alert.alert(
        'Validation Error',
        'Please check the highlighted fields and correct any errors.'
      );
    }
  };

  return (
    <ScreenContainer avoidKeyboard>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="close" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          New Task
        </Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Title */}
        <AppInput
          label="Task Title"
          required
          placeholder="e.g. Inspect Substation Valve"
          value={formData.title}
          onChangeText={v => handleFieldChange('title', v)}
          error={errors.title}
        />

        {/* Description */}
        <AppInput
          label="Description"
          required
          multiline
          numberOfLines={4}
          placeholder="Provide detailed work instructions..."
          value={formData.description}
          onChangeText={v => handleFieldChange('description', v)}
          error={errors.description}
          inputStyle={{ minHeight: 90, textAlignVertical: 'top' }}
        />

        {/* Due Date & Time */}
        <AppInput
          label="Due Date & Time (ISO or YYYY-MM-DDTHH:mm)"
          required
          placeholder="2026-09-12T14:30"
          value={formData.dueDate}
          onChangeText={v => handleFieldChange('dueDate', v)}
          error={errors.dueDate}
          helperText="A reminder will be scheduled 30 min before this deadline."
        />

        {/* Location Address */}
        <AppInput
          label="Location Name / Address"
          required
          placeholder="e.g. 100 Industrial Park Way, Sector 4"
          value={formData.location}
          onChangeText={v => handleFieldChange('location', v)}
          error={errors.location}
        />

        {/* Coordinates Section */}
        <View style={styles.coordSection}>
          <Text style={[styles.sectionLabel, { color: colors.textPrimary }]}>
            Geographic Coordinates (for Map)
          </Text>
          <View style={styles.coordRow}>
            <View style={{ flex: 1, marginRight: spacing.sm }}>
              <AppInput
                label="Latitude"
                required
                keyboardType="numeric"
                placeholder="55.7558"
                value={String(formData.latitude)}
                onChangeText={v => handleFieldChange('latitude', v)}
                error={errors.latitude}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppInput
                label="Longitude"
                required
                keyboardType="numeric"
                placeholder="37.6173"
                value={String(formData.longitude)}
                onChangeText={v => handleFieldChange('longitude', v)}
                error={errors.longitude}
              />
            </View>
          </View>
        </View>

        {/* Attachments */}
        <AttachmentPicker
          attachments={formData.attachments}
          onAddAttachment={handleAddAttachment}
          onRemoveAttachment={handleRemoveAttachment}
          editable={true}
        />

        {/* Submit Button */}
        <AppButton
          title="Create Task"
          onPress={handleSave}
          loading={isSubmitting}
          size="large"
          style={styles.submitBtn}
          icon={<Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />}
        />
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 0.5,
  },
  backBtn: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: fontSizes.headline,
    fontWeight: fontWeights.bold,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  coordSection: {
    marginBottom: spacing.xs,
  },
  sectionLabel: {
    fontSize: fontSizes.subhead,
    fontWeight: fontWeights.semibold,
    marginBottom: spacing.xs,
  },
  coordRow: {
    flexDirection: 'row',
  },
  submitBtn: {
    marginTop: spacing.md,
  },
});
