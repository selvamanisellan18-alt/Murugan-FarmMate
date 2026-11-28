import { createFarmDoc, deleteFarmDoc, updateFarmDoc } from './firestoreAdapter';

export async function saveMilkLog(farmId, data, user, existingId = null) {
  const morningLitres = Number(data.morningLitres || 0);
  const morningRate = Number(data.morningRate || 0);
  const eveningLitres = Number(data.eveningLitres || 0);
  const eveningRate = Number(data.eveningRate || 0);
  const totalLitres = Number((morningLitres + eveningLitres).toFixed(2));
  const totalAmount = Number(
    (morningLitres * morningRate + eveningLitres * eveningRate).toFixed(2)
  );

  const species = data.species || 'Cow';
  const payload = {
    date: data.date,
    species,
    mode: data.mode || 'all',
    animalId: data.animalId || '',
    animalTag: data.animalTag || '',
    morningLitres,
    morningRate,
    eveningLitres,
    eveningRate,
    totalLitres,
    totalAmount,
  };

  let logId = existingId;
  if (existingId) {
    await updateFarmDoc(farmId, 'milkLogs', existingId, payload, user);
  } else {
    logId = await createFarmDoc(farmId, 'milkLogs', payload, user);
  }

  // Auto-sync milk income into Finance transactions
  const linkedTxnId = `milk_txn_${logId}`;
  if (totalAmount > 0) {
    const belongsTo = species === 'Goat' ? 'Goats' : 'Cows';
    const noteLabel = data.animalTag
      ? `${species} milk (${data.animalTag}) — ${totalLitres} L`
      : `Daily ${species.toLowerCase()} milk — ${totalLitres} L`;

    await createFarmDoc(
      farmId,
      'transactions',
      {
        type: 'income',
        date: data.date,
        category: 'Milk Sale',
        amount: totalAmount,
        belongsTo,
        note: noteLabel,
        sourceRef: { type: 'milk', id: logId },
      },
      user,
      linkedTxnId
    );
  } else {
    await deleteFarmDoc(farmId, 'transactions', linkedTxnId, user).catch(() => {});
  }

  return logId;
}

export async function deleteMilkLog(farmId, logId, user) {
  await deleteFarmDoc(farmId, 'milkLogs', logId, user);
  await deleteFarmDoc(farmId, 'transactions', `milk_txn_${logId}`, user).catch(() => {});
}
