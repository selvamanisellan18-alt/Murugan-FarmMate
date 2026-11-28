import { createFarmDoc, deleteFarmDoc, updateFarmDoc } from './firestoreAdapter';

export async function saveHealthRecord(farmId, data, user, existingId = null) {
  const species = data.species || 'Cow';
  const cost = Number(data.cost || 0);
  const payload = {
    animalId: data.animalId || '',
    animalTag: data.animalTag || '',
    animalName: data.animalName || '',
    species,
    type: data.type || 'Vaccination',
    date: data.date,
    description: String(data.description || '').trim(),
    medicineDose: String(data.medicineDose || '').trim(),
    cost,
    nextDueDate: data.nextDueDate || '',
  };

  let healthId = existingId;
  if (existingId) {
    await updateFarmDoc(farmId, 'health', existingId, payload, user);
  } else {
    healthId = await createFarmDoc(farmId, 'health', payload, user);
  }

  // Auto-log expense into Finance if cost > 0
  const linkedTxnId = `health_txn_${healthId}`;
  if (cost > 0) {
    const belongsTo = species === 'Goat' ? 'Goats' : 'Cows';
    await createFarmDoc(
      farmId,
      'transactions',
      {
        type: 'expense',
        date: data.date,
        category: payload.type === 'Vaccination' ? 'Vaccination & Vet' : 'Medicine & Treatment',
        amount: cost,
        belongsTo,
        note: `${payload.type}: ${payload.description || payload.animalTag || species}`,
        sourceRef: { type: 'health', id: healthId },
      },
      user,
      linkedTxnId
    );
  } else {
    await deleteFarmDoc(farmId, 'transactions', linkedTxnId, user).catch(() => {});
  }

  // Auto-create Reminder if nextDueDate is set
  const linkedRemId = `rem_health_${healthId}`;
  if (payload.nextDueDate) {
    await createFarmDoc(
      farmId,
      'reminders',
      {
        title: `${payload.type} due: ${payload.animalTag || payload.animalName || species}`,
        dueDate: payload.nextDueDate,
        note: payload.description || payload.medicineDose || '',
        sourceType: 'health',
        sourceId: healthId,
        species,
        isDone: false,
      },
      user,
      linkedRemId
    );
  } else {
    await deleteFarmDoc(farmId, 'reminders', linkedRemId, user).catch(() => {});
  }

  return healthId;
}

export async function deleteHealthRecord(farmId, healthId, user) {
  await deleteFarmDoc(farmId, 'health', healthId, user);
  await deleteFarmDoc(farmId, 'transactions', `health_txn_${healthId}`, user).catch(() => {});
  await deleteFarmDoc(farmId, 'reminders', `rem_health_${healthId}`, user).catch(() => {});
}
