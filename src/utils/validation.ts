import { TaskFormData, TaskValidationError } from '../types/task';
import { isValidDate } from './dateUtils';

export function validateTaskForm(data: TaskFormData): {
  isValid: boolean;
  errors: TaskValidationError;
} {
  const errors: TaskValidationError = {};

  // Title validation
  if (!data.title || data.title.trim().length === 0) {
    errors.title = 'Title is required';
  } else if (data.title.trim().length < 2) {
    errors.title = 'Title must be at least 2 characters';
  } else if (data.title.length > 100) {
    errors.title = 'Title must be less than 100 characters';
  }

  // Description validation
  if (!data.description || data.description.trim().length === 0) {
    errors.description = 'Description is required';
  } else if (data.description.trim().length < 5) {
    errors.description = 'Description must be at least 5 characters';
  }

  // Due Date validation
  if (!data.dueDate) {
    errors.dueDate = 'Due date and time is required';
  } else if (!isValidDate(data.dueDate)) {
    errors.dueDate = 'Invalid date format';
  }

  // Location validation
  if (!data.location || data.location.trim().length === 0) {
    errors.location = 'Location address or name is required';
  }

  // Latitude validation
  const latNum = typeof data.latitude === 'string' ? parseFloat(data.latitude) : data.latitude;
  if (data.latitude === '' || data.latitude === null || data.latitude === undefined || isNaN(latNum)) {
    errors.latitude = 'Valid latitude (-90 to 90) is required';
  } else if (latNum < -90 || latNum > 90) {
    errors.latitude = 'Latitude must be between -90 and 90';
  }

  // Longitude validation
  const lngNum = typeof data.longitude === 'string' ? parseFloat(data.longitude) : data.longitude;
  if (data.longitude === '' || data.longitude === null || data.longitude === undefined || isNaN(lngNum)) {
    errors.longitude = 'Valid longitude (-180 to 180) is required';
  } else if (lngNum < -180 || lngNum > 180) {
    errors.longitude = 'Longitude must be between -180 and 180';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
