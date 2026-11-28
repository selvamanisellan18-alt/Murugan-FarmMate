import { createFarmDoc, deleteFarmDoc, updateFarmDoc } from './firestoreAdapter';

export async function saveAnimal(farmId, data, user, existingId = null) {
  const payload = {
    species: data.species || 'Cow',
    tagNo: String(data.tagNo || '').trim(),
    name: String(data.name || '').trim(),
    breed: String(data.breed || '').trim(),
    gender: data.gender || 'Female',
    dob: data.dob || '',
    motherTag: String(data.motherTag || '').trim(),
    purchasePrice: Number(data.purchasePrice || 0),
    status: data.status || 'Active',
    notes: String(data.notes || '').trim(),
  };

  if (existingId) {
    await updateFarmDoc(farmId, 'animals', existingId, payload, user);
    return existingId;
  }
  return createFarmDoc(farmId, 'animals', payload, user);
}

export async function deleteAnimal(farmId, animalId, user) {
  return deleteFarmDoc(farmId, 'animals', animalId, user);
}
