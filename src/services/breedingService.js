import { calculateExpectedDelivery } from '../utils/dateHelpers';
import { createFarmDoc, deleteFarmDoc, updateFarmDoc } from './firestoreAdapter';

export async function saveBreedingRecord(farmId, data, user, existingId = null) {
  const species = data.species || 'Cow';
  const expectedDeliveryDate =
    data.expectedDeliveryDate || calculateExpectedDelivery(data.matingDate, species);

  const payload = {
    animalId: data.animalId || '',
    animalTag: data.animalTag || '',
    animalName: data.animalName || '',
    species,
    matingDate: data.matingDate,
    method: data.method || 'Natural',
    sireId: String(data.sireId || '').trim(),
    expectedDeliveryDate,
    status: data.status || 'Pending',
    notes: String(data.notes || '').trim(),
  };

  let recordId = existingId;
  if (existingId) {
    await updateFarmDoc(farmId, 'breeding', existingId, payload, user);
  } else {
    recordId = await createFarmDoc(farmId, 'breeding', payload, user);
  }

  // Auto-create / update linked Reminder for Expected Delivery
  const linkedRemId = `rem_breed_${recordId}`;
  if (expectedDeliveryDate) {
    const isFinished = payload.status === 'Delivered' || payload.status === 'Failed';
    await createFarmDoc(
      farmId,
      'reminders',
      {
        title: `Expected delivery: ${payload.animalTag || payload.animalName || species}`,
        dueDate: expectedDeliveryDate,
        note: `${species} (${payload.method}) · Sire: ${payload.sireId || 'N/A'}`,
        sourceType: 'breeding',
        sourceId: recordId,
        species,
        isDone: isFinished,
      },
      user,
      linkedRemId
    );
  }

  return recordId;
}

export async function deleteBreedingRecord(farmId, recordId, user) {
  await deleteFarmDoc(farmId, 'breeding', recordId, user);
  await deleteFarmDoc(farmId, 'reminders', `rem_breed_${recordId}`, user).catch(() => {});
}
