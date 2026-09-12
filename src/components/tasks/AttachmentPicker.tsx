import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  Modal,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Attachment } from '../../types/task';
import { useTheme } from '../../state/ThemeContext';
import { saveAttachmentLocally, deleteAttachmentFile } from '../../utils/fileUtils';
import { borderRadius, fontSizes, fontWeights, spacing } from '../../theme';

interface AttachmentPickerProps {
  attachments: Attachment[];
  onAddAttachment: (attachment: Attachment) => void;
  onRemoveAttachment: (id: string) => void;
  editable?: boolean;
}

export const AttachmentPicker: React.FC<AttachmentPickerProps> = ({
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  editable = true,
}) => {
  const { colors } = useTheme();
  const [selectedImage, setSelectedImage] = useState<Attachment | null>(null);

  const handlePickFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please allow access to your photo library to attach pictures.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const saved = await saveAttachmentLocally(asset.uri, asset.fileName || undefined);
        onAddAttachment(saved);
      }
    } catch (error) {
      console.warn('[AttachmentPicker] Gallery error:', error);
      Alert.alert('Error', 'Could not open photo library.');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please allow camera access to take task photos.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const saved = await saveAttachmentLocally(asset.uri, asset.fileName || undefined);
        onAddAttachment(saved);
      }
    } catch (error) {
      console.warn('[AttachmentPicker] Camera error:', error);
      Alert.alert('Error', 'Could not access camera.');
    }
  };

  const confirmDelete = (attachment: Attachment) => {
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove this attachment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await deleteAttachmentFile(attachment.fileUri);
            onRemoveAttachment(attachment.id);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.textPrimary }]}>Attachments</Text>

      {/* Buttons to pick or take photo */}
      {editable ? (
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handlePickFromGallery}
            activeOpacity={0.7}
          >
            <Ionicons name="images-outline" size={18} color={colors.primary} />
            <Text style={[styles.actionBtnText, { color: colors.primary }]}>
              Choose from Gallery
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleTakePhoto}
            activeOpacity={0.7}
          >
            <Ionicons name="camera-outline" size={18} color={colors.primary} />
            <Text style={[styles.actionBtnText, { color: colors.primary }]}>
              Take Photo
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Thumbnails grid */}
      {attachments.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbScroll}>
          {attachments.map(att => (
            <View key={att.id} style={styles.thumbWrapper}>
              <TouchableOpacity
                onPress={() => setSelectedImage(att)}
                activeOpacity={0.8}
              >
                <Image
                  source={{ uri: att.fileUri }}
                  style={[styles.thumb, { borderColor: colors.border }]}
                />
              </TouchableOpacity>

              {editable ? (
                <TouchableOpacity
                  style={[styles.deleteBadge, { backgroundColor: colors.danger }]}
                  onPress={() => confirmDelete(att)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close" size={14} color="#FFFFFF" />
                </TouchableOpacity>
              ) : null}
            </View>
          ))}
        </ScrollView>
      ) : (
        <Text style={[styles.noAttachments, { color: colors.textMuted }]}>
          No photos attached yet.
        </Text>
      )}

      {/* Full-screen image preview modal */}
      <Modal
        visible={!!selectedImage}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedImage(null)}
      >
        <TouchableWithoutFeedback onPress={() => setSelectedImage(null)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} numberOfLines={1}>
                {selectedImage?.fileName || 'Attachment Preview'}
              </Text>
              <TouchableOpacity onPress={() => setSelectedImage(null)}>
                <Ionicons name="close-circle" size={32} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {selectedImage ? (
              <Image
                source={{ uri: selectedImage.fileUri }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            ) : null}
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: fontSizes.subhead,
    fontWeight: fontWeights.semibold,
    marginBottom: spacing.xs,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    minHeight: 44,
  },
  actionBtnText: {
    fontSize: fontSizes.footnote,
    fontWeight: fontWeights.semibold,
    marginLeft: spacing.xs,
  },
  thumbScroll: {
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
  thumbWrapper: {
    position: 'relative',
    marginRight: spacing.sm,
  },
  thumb: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    backgroundColor: '#E2E8F0',
  },
  deleteBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  noAttachments: {
    fontSize: fontSizes.footnote,
    fontStyle: 'italic',
    marginTop: spacing.xxs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  modalHeader: {
    position: 'absolute',
    top: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: fontSizes.headline,
    fontWeight: fontWeights.semibold,
    flex: 1,
    marginRight: spacing.md,
  },
  modalImage: {
    width: '100%',
    height: '80%',
  },
});
