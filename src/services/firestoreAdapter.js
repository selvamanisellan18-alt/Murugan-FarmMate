import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';

const DEMO_STORAGE_KEY = 'farmmate_demo_db_v1';
export const DEMO_CHANGE_EVENT = 'farmmate-demo-db-change';

const EMPTY_DB = {
  animals: [],
  milkLogs: [],
  breeding: [],
  health: [],
  feedLogs: [],
  transactions: [],
  reminders: [],
};

export function readDemoDB() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return { ...EMPTY_DB };
    const parsed = JSON.parse(raw);
    return { ...EMPTY_DB, ...parsed };
  } catch {
    return { ...EMPTY_DB };
  }
}

export function writeDemoDB(nextDb) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(nextDb));
  window.dispatchEvent(new CustomEvent(DEMO_CHANGE_EVENT, { detail: nextDb }));
}

function makeId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function buildAuditMeta(user) {
  return {
    createdBy: {
      uid: user?.uid || 'demo-user',
      name: user?.name || user?.email?.split('@')[0] || 'Farm User',
      email: user?.email || '',
    },
  };
}

export async function createFarmDoc(farmId, collectionName, data, user, explicitId = null) {
  const audit = buildAuditMeta(user);
  if (isFirebaseConfigured && db && !user?.isDemo) {
    const colRef = collection(db, 'farms', farmId, collectionName);
    const payload = {
      ...data,
      ...audit,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (explicitId) {
      const ref = doc(db, 'farms', farmId, collectionName, explicitId);
      await setDoc(ref, payload);
      return explicitId;
    }
    const docRef = await addDoc(colRef, payload);
    return docRef.id;
  }

  const current = readDemoDB();
  const id = explicitId || makeId(collectionName.slice(0, 3));
  const nowIso = new Date().toISOString();
  const item = {
    id,
    ...data,
    ...audit,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  const list = current[collectionName] || [];
  const existsIdx = list.findIndex((x) => x.id === id);
  if (existsIdx >= 0) {
    current[collectionName] = list.map((x) =>
      x.id === id ? { ...item, createdAt: x.createdAt || nowIso } : x
    );
  } else {
    current[collectionName] = [item, ...list];
  }
  writeDemoDB(current);
  return id;
}

export async function updateFarmDoc(farmId, collectionName, docId, updates, user) {
  const audit = buildAuditMeta(user);
  if (isFirebaseConfigured && db && !user?.isDemo) {
    const ref = doc(db, 'farms', farmId, collectionName, docId);
    await updateDoc(ref, {
      ...updates,
      lastUpdatedBy: audit.createdBy,
      updatedAt: serverTimestamp(),
    });
    return;
  }

  const current = readDemoDB();
  current[collectionName] = (current[collectionName] || []).map((item) =>
    item.id === docId
      ? {
          ...item,
          ...updates,
          lastUpdatedBy: audit.createdBy,
          updatedAt: new Date().toISOString(),
        }
      : item
  );
  writeDemoDB(current);
}

export async function deleteFarmDoc(farmId, collectionName, docId, user) {
  if (isFirebaseConfigured && db && !user?.isDemo) {
    const ref = doc(db, 'farms', farmId, collectionName, docId);
    await deleteDoc(ref);
    return;
  }

  const current = readDemoDB();
  current[collectionName] = (current[collectionName] || []).filter((item) => item.id !== docId);
  writeDemoDB(current);
}
