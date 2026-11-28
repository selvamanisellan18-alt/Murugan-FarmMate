import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { DEMO_CHANGE_EVENT, readDemoDB } from '../services/firestoreAdapter';
import { useAuth } from './AuthContext';

const FarmDataContext = createContext(null);

const COLLECTIONS = [
  'animals',
  'milkLogs',
  'breeding',
  'health',
  'feedLogs',
  'transactions',
  'reminders',
];

export function FarmDataProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState({
    animals: [],
    milkLogs: [],
    breeding: [],
    health: [],
    feedLogs: [],
    transactions: [],
    reminders: [],
  });
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [hasPendingWrites, setHasPendingWrites] = useState(false);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (!user?.farmId) {
      setLoading(false);
      return;
    }

    if (!isFirebaseConfigured || !db || user.isDemo) {
      setData(readDemoDB());
      setLoading(false);
      const handleDemoChange = (e) => {
        setData(e.detail || readDemoDB());
      };
      window.addEventListener(DEMO_CHANGE_EVENT, handleDemoChange);
      return () => window.removeEventListener(DEMO_CHANGE_EVENT, handleDemoChange);
    }

    setLoading(true);
    const pendingMap = {};
    const unsubscribes = COLLECTIONS.map((colName) => {
      const colRef = collection(db, 'farms', user.farmId, colName);
      return onSnapshot(
        colRef,
        { includeMetadataChanges: true },
        (snapshot) => {
          const rows = snapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          }));
          pendingMap[colName] = snapshot.metadata.hasPendingWrites;
          setHasPendingWrites(Object.values(pendingMap).some(Boolean));
          setData((prev) => ({
            ...prev,
            [colName]: rows,
          }));
          setLoading(false);
        },
        () => {
          setLoading(false);
        }
      );
    });

    return () => {
      unsubscribes.forEach((unsub) => unsub());
    };
  }, [user?.farmId, user?.isDemo]);

  const syncStatus = useMemo(() => {
    if (user?.isDemo || !isFirebaseConfigured) return isOnline ? 'demo' : 'offline';
    if (!isOnline) return 'offline';
    if (hasPendingWrites) return 'syncing';
    return 'online';
  }, [user?.isDemo, isOnline, hasPendingWrites]);

  return (
    <FarmDataContext.Provider
      value={{
        ...data,
        farmId: user?.farmId || '',
        loading,
        isOnline,
        hasPendingWrites,
        syncStatus,
      }}
    >
      {children}
    </FarmDataContext.Provider>
  );
}

export function useFarmData() {
  const ctx = useContext(FarmDataContext);
  if (!ctx) throw new Error('useFarmData must be used inside FarmDataProvider');
  return ctx;
}
