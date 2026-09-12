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

type Props = NativeStackScreenProps<TaskStackParamList, 'EditTask'>;

export const EditTaskScreen: React.FC<Props> = ({ route, navigation }) => {
  const { taskId } = route.params;
  const { getTaskById, updateTask } = useTasks();
  const { colors } = useTheme();

  const task = getTaskById(taskId);

  const [formData, setFormData] = useState<TaskFormData>({
    title: task ? task.title : '',
    description: task ? task.description : '',
    dueDate: task ? task.dueDate : '',
    location: task ? task.location : '',
    latitude: task ? String(task.latitude) : '0',
    longitude: task ? String(task.longitude) : '0',
    attachments: task ? [...task.attachments] : [],
  });

  const [errors, setErrors] = useState<TaskValidationError>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!task) {
    return (
      <ScreenContainer>
        <View style={styles.notFound}>
          <Text style={{ color: colors.textPrimary }}>Task not found.</Text>
        </View>
      </ScreenContainer>
    );
  }

  const handleFieldChange = (field: keyof TaskFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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

    const result = await updateTask(task.id, payload);
    setIsSubmitting(false);

    if (result.success) {
      navigation.goBack();
    } else if (result.errors) {
      setErrors(result.errors);
      Alert.alert(
        'Validation Error',
        'Please correct the highlighted fields before saving.'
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
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
          Edit Task
        </Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <AppInput
          label="Task Title"
          required
          placeholder="Task title"
          value={formData.title}
          onChangeText={v => handleFieldChange('title', v)}
          error={errors.title}
        />

        <AppInput
          label="Description"
          required
          multiline
          numberOfLines={4}
          placeholder="Task description..."
          value={formData.description}
          onChangeText={v => handleFieldChange('description', v)}
          error={errors.description}
          inputStyle={{ minHeight: 90, textAlignVertical: 'top' }}
        />

        <AppInput
          label="Due Date & Time"
          required
          placeholder="YYYY-MM-DDTHH:mm"
          value={formData.dueDate}
          onChangeText={v => handleFieldChange('dueDate', v)}
          error={errors.dueDate}
        />

        <AppInput
          label="Location Name / Address"
          required
          placeholder="Worksite location"
          value={formData.location}
          onChangeText={v => handleFieldChange('location', v)}
          error={errors.location}
        />

        <View style={styles.coordRow}>
          <View style={{ flex: 1, marginRight: spacing.sm }}>
            <AppInput
              label="Latitude"
              required
              keyboardType="numeric"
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
              value={String(formData.longitude)}
              onChangeText={v => handleFieldChange('longitude', v)}
              error={errors.longitude}
            />
          </View>
        </View>

        <AttachmentPicker
          attachments={formData.attachments}
          onAddAttachment={handleAddAttachment}
          onRemoveAttachment={handleRemoveAttachment}
          editable={true}
        />

        <AppButton
          title="Save Changes"
          onPress={handleSave}
          loading={isSubmitting}
          size="large"
          style={styles.saveBtn}
          icon={<Ionicons name="save-outline" size={20} color="#FFFFFF" />}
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
  coordRow: {
    flexDirection: 'row',
  },
  saveBtn: {
    marginTop: spacing.md,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
