import { createFarmDoc, deleteFarmDoc, updateFarmDoc } from './firestoreAdapter';

export const INCOME_CATEGORIES = [
  'Milk Sale',
  'Animal Sale',
  'Goat Batch Sale',
  'Manure / Compost',
  'Subsidy / Grant',
  'Other Income',
];

export const EXPENSE_CATEGORIES = [
  'Feed & Fodder',
  'Medicine & Treatment',
  'Vaccination & Vet',
  'Labour & Wages',
  'Animal Purchase',
  'Equipment & Repairs',
  'Electricity & Water',
  'Transport',
  'Other Expense',
];

export async function saveTransaction(farmId, data, user, existingId = null) {
  const payload = {
    type: data.type === 'expense' ? 'expense' : 'income',
    date: data.date,
    category: data.category || (data.type === 'expense' ? 'Other Expense' : 'Other Income'),
    amount: Number(data.amount || 0),
    belongsTo: data.belongsTo || 'Whole farm',
    note: String(data.note || '').trim(),
    sourceRef: data.sourceRef || null,
  };

  if (existingId) {
    await updateFarmDoc(farmId, 'transactions', existingId, payload, user);
    return existingId;
  }
  return createFarmDoc(farmId, 'transactions', payload, user);
}

export async function recordGoatBatchSale(farmId, data, user, existingId = null) {
  const count = Number(data.count || 0);
  const totalWeight = Number(data.totalWeight || 0);
  const saleAmount = Number(data.saleAmount || 0);
  const details = [
    count ? `${count} goats` : '',
    totalWeight ? `${totalWeight} kg total` : '',
    data.note ? data.note.trim() : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const payload = {
    type: 'income',
    date: data.date,
    category: 'Goat Batch Sale',
    amount: saleAmount,
    belongsTo: 'Goats',
    note: details || 'Bulk goat batch sale',
    batchMeta: { count, totalWeight, rawNote: String(data.note || '').trim() },
    sourceRef: { type: 'goat_batch_sale' },
  };

  if (existingId) {
    await updateFarmDoc(farmId, 'transactions', existingId, payload, user);
    return existingId;
  }
  return createFarmDoc(farmId, 'transactions', payload, user);
}

export async function deleteTransaction(farmId, txnId, user) {
  return deleteFarmDoc(farmId, 'transactions', txnId, user);
}
