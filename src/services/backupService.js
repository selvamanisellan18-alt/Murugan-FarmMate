import { collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { buildAuditMeta, readDemoDB, writeDemoDB } from './firestoreAdapter';
import { getTodayISO } from '../utils/dateHelpers';

const COLLECTION_KEYS = [
  'animals',
  'milkLogs',
  'breeding',
  'health',
  'feedLogs',
  'transactions',
  'reminders',
];

export function exportFarmBackupJSON(farmData, farmId) {
  const payload = {
    app: 'Murugan FarmMate',
    version: 2,
    farmId,
    exportedAt: new Date().toISOString(),
    collections: COLLECTION_KEYS.reduce((acc, key) => {
      acc[key] = farmData[key] || [];
      return acc;
    }, {}),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `murugan-farmmate-backup-${getTodayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function normalizeImportedCollections(raw) {
  const src = raw?.collections || raw?.data || raw || {};
  return {
    animals: src.animals || src.cows || src.livestock || [],
    milkLogs: src.milkLogs || src.milk || [],
    breeding: src.breeding || src.breedingRecords || [],
    health: src.health || src.healthRecords || [],
    feedLogs: src.feedLogs || src.feed || [],
    transactions: src.transactions || src.finance || [],
    reminders: src.reminders || [],
  };
}

export async function restoreFarmBackupJSON(farmId, rawJson, user) {
  const normalized = normalizeImportedCollections(rawJson);
  const audit = buildAuditMeta(user);
  let totalImported = 0;

  if (isFirebaseConfigured && db && !user?.isDemo) {
    let batch = writeBatch(db);
    let opCount = 0;

    for (const key of COLLECTION_KEYS) {
      const items = Array.isArray(normalized[key]) ? normalized[key] : [];
      for (const item of items) {
        const { id, createdAt: _c, updatedAt: _u, ...rest } = item;
        const colRef = collection(db, 'farms', farmId, key);
        const docRef = id ? doc(colRef, String(id)) : doc(colRef);
        batch.set(
          docRef,
          {
            ...rest,
            createdBy: item.createdBy || audit.createdBy,
            restoredBy: audit.createdBy,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        opCount += 1;
        totalImported += 1;

        if (opCount >= 400) {
          await batch.commit();
          batch = writeBatch(db);
          opCount = 0;
        }
      }
    }

    if (opCount > 0) {
      await batch.commit();
    }
    return totalImported;
  }

  // Demo workspace merge
  const current = readDemoDB();
  for (const key of COLLECTION_KEYS) {
    const incoming = Array.isArray(normalized[key]) ? normalized[key] : [];
    const byId = new Map((current[key] || []).map((x) => [x.id, x]));
    for (const item of incoming) {
      const id = item.id || `${key.slice(0, 3)}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      byId.set(id, {
        ...item,
        id,
        createdBy: item.createdBy || audit.createdBy,
        updatedAt: new Date().toISOString(),
      });
      totalImported += 1;
    }
    current[key] = Array.from(byId.values());
  }
  writeDemoDB(current);
  return totalImported;
}
