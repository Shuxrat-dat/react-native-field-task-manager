import * as FileSystem from 'expo-file-system/legacy';
import { Attachment } from '../types/task';

const ATTACHMENTS_DIR = `${FileSystem.documentDirectory}task_attachments/`;

export async function ensureAttachmentsDirectoryExists(): Promise<void> {
  try {
    const dirInfo = await FileSystem.getInfoAsync(ATTACHMENTS_DIR);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(ATTACHMENTS_DIR, { intermediates: true });
    }
  } catch (error) {
    console.warn('[FileUtils] Failed to create attachments directory:', error);
  }
}

export async function saveAttachmentLocally(sourceUri: string, originalName?: string): Promise<Attachment> {
  await ensureAttachmentsDirectoryExists();

  const id = `att_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const ext = sourceUri.split('.').pop()?.split('?')[0] || 'jpg';
  const fileName = originalName || `photo_${Date.now()}.${ext}`;
  const destinationUri = `${ATTACHMENTS_DIR}${id}.${ext}`;

  try {
    await FileSystem.copyAsync({
      from: sourceUri,
      to: destinationUri,
    });

    const fileInfo = await FileSystem.getInfoAsync(destinationUri);

    return {
      id,
      fileName,
      fileUri: destinationUri,
      fileSize: fileInfo.exists ? fileInfo.size : undefined,
      mimeType: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    console.warn('[FileUtils] copyAsync failed, falling back to original URI:', error);
    return {
      id,
      fileName,
      fileUri: sourceUri,
      createdAt: new Date().toISOString(),
    };
  }
}

export async function deleteAttachmentFile(fileUri: string): Promise<void> {
  try {
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    if (fileInfo.exists) {
      await FileSystem.deleteAsync(fileUri, { idempotent: true });
    }
  } catch (error) {
    console.warn('[FileUtils] Error deleting attachment file:', error);
  }
}

export async function checkFileExists(fileUri: string): Promise<boolean> {
  try {
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    return fileInfo.exists;
  } catch {
    return false;
  }
}
