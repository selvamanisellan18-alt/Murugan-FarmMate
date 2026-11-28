import { createFarmDoc, deleteFarmDoc, updateFarmDoc } from './firestoreAdapter';

export async function saveFeedLog(farmId, data, user, existingId = null) {
  const type = data.type === 'out' ? 'out' : 'in';
  const quantity = Number(data.quantity || 0);
  const cost = type === 'in' ? Number(data.cost || 0) : 0;

  const payload = {
    type,
    itemName: String(data.itemName || '').trim(),
    quantity,
    unit: data.unit || 'kg',
    cost,
    date: data.date,
    belongsTo: data.belongsTo || 'Whole farm',
    note: String(data.note || '').trim(),
  };

  let feedId = existingId;
  if (existingId) {
    await updateFarmDoc(farmId, 'feedLogs', existingId, payload, user);
  } else {
    feedId = await createFarmDoc(farmId, 'feedLogs', payload, user);
  }

  const linkedTxnId = `feed_txn_${feedId}`;
  // Stock In auto-logs Finance Expense (and updates/removes on edit)
  if (type === 'in' && cost > 0) {
    await createFarmDoc(
      farmId,
      'transactions',
      {
        type: 'expense',
        date: data.date,
        category: 'Feed & Fodder',
        amount: cost,
        belongsTo: payload.belongsTo,
        note: `Feed purchase: ${payload.itemName} (${quantity} ${payload.unit})`,
        sourceRef: { type: 'feed', id: feedId },
      },
      user,
      linkedTxnId
    );
  } else {
    await deleteFarmDoc(farmId, 'transactions', linkedTxnId, user).catch(() => {});
  }

  return feedId;
}

export async function deleteFeedLog(farmId, feedId, user) {
  await deleteFarmDoc(farmId, 'feedLogs', feedId, user);
  await deleteFarmDoc(farmId, 'transactions', `feed_txn_${feedId}`, user).catch(() => {});
}

export function computeFeedStock(feedLogs = []) {
  const map = new Map();
  for (const log of feedLogs) {
    const key = `${(log.itemName || '').trim().toLowerCase()}__${log.unit || 'kg'}`;
    if (!map.has(key)) {
      map.set(key, {
        itemName: (log.itemName || '').trim(),
        unit: log.unit || 'kg',
        stockIn: 0,
        stockOut: 0,
        available: 0,
        totalSpent: 0,
      });
    }
    const entry = map.get(key);
    const qty = Number(log.quantity || 0);
    if (log.type === 'out') {
      entry.stockOut += qty;
      entry.available -= qty;
    } else {
      entry.stockIn += qty;
      entry.available += qty;
      entry.totalSpent += Number(log.cost || 0);
    }
  }
  return Array.from(map.values()).sort((a, b) => a.itemName.localeCompare(b.itemName));
}
