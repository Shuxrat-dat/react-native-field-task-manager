import { validateTaskForm } from '../validation';
import { TaskFormData } from '../../types/task';

describe('Task Form Validation', () => {
  const validForm: TaskFormData = {
    title: 'Replace High Voltage Fuse',
    description: 'De-energize circuit B-2 and replace 50A ceramic fuse.',
    dueDate: '2026-09-12T14:00:00.000Z',
    location: 'Building 4, Power Station',
    latitude: 55.7558,
    longitude: 37.6173,
    attachments: [],
  };

  it('validates a complete and correct task form', () => {
    const result = validateTaskForm(validForm);
    expect(result.isValid).toBe(true);
    expect(Object.keys(result.errors).length).toBe(0);
  });

  it('fails when title is empty or too short', () => {
    const emptyTitle = validateTaskForm({ ...validForm, title: '   ' });
    expect(emptyTitle.isValid).toBe(false);
    expect(emptyTitle.errors.title).toBe('Title is required');

    const shortTitle = validateTaskForm({ ...validForm, title: 'A' });
    expect(shortTitle.isValid).toBe(false);
    expect(shortTitle.errors.title).toBe('Title must be at least 2 characters');
  });

  it('fails when description is missing or too short', () => {
    const emptyDesc = validateTaskForm({ ...validForm, description: '' });
    expect(emptyDesc.isValid).toBe(false);
    expect(emptyDesc.errors.description).toBe('Description is required');

    const shortDesc = validateTaskForm({ ...validForm, description: 'Fix' });
    expect(shortDesc.isValid).toBe(false);
    expect(shortDesc.errors.description).toBe('Description must be at least 5 characters');
  });

  it('fails when due date is invalid', () => {
    const invalidDate = validateTaskForm({ ...validForm, dueDate: 'not-a-date' });
    expect(invalidDate.isValid).toBe(false);
    expect(invalidDate.errors.dueDate).toBe('Invalid date format');
  });

  it('fails when location is empty', () => {
    const emptyLoc = validateTaskForm({ ...validForm, location: '  ' });
    expect(emptyLoc.isValid).toBe(false);
    expect(emptyLoc.errors.location).toBe('Location address or name is required');
  });

  it('validates latitude boundaries (-90 to 90)', () => {
    const outOfBoundsLat = validateTaskForm({ ...validForm, latitude: 95.5 });
    expect(outOfBoundsLat.isValid).toBe(false);
    expect(outOfBoundsLat.errors.latitude).toBe('Latitude must be between -90 and 90');

    const nanLat = validateTaskForm({ ...validForm, latitude: 'invalid' as any });
    expect(nanLat.isValid).toBe(false);
  });

  it('validates longitude boundaries (-180 to 180)', () => {
    const outOfBoundsLng = validateTaskForm({ ...validForm, longitude: -195.0 });
    expect(outOfBoundsLng.isValid).toBe(false);
    expect(outOfBoundsLng.errors.longitude).toBe('Longitude must be between -180 and 180');
  });
});
