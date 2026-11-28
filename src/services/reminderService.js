import { createFarmDoc, deleteFarmDoc, updateFarmDoc } from './firestoreAdapter';

export async function saveReminder(farmId, data, user, existingId = null) {
  const payload = {
    title: String(data.title || '').trim(),
    dueDate: data.dueDate,
    note: String(data.note || '').trim(),
    sourceType: data.sourceType || 'custom',
    sourceId: data.sourceId || null,
    isDone: Boolean(data.isDone),
  };

  if (existingId) {
    await updateFarmDoc(farmId, 'reminders', existingId, payload, user);
    return existingId;
  }
  return createFarmDoc(farmId, 'reminders', payload, user);
}

export async function toggleReminderDone(farmId, reminderId, isDone, user) {
  return updateFarmDoc(farmId, 'reminders', reminderId, { isDone: Boolean(isDone) }, user);
}

export async function deleteReminder(farmId, reminderId, user) {
  return deleteFarmDoc(farmId, 'reminders', reminderId, user);
}
