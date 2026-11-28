import React, { useRef, useState } from 'react';
import { Check, Cloud, Download, History, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { exportFarmBackupJSON, restoreFarmBackupJSON } from '../../services/backupService';

export default function BackupRestore() {
  const { user } = useAuth();
  const farmData = useFarmData();
  const toast = useToast();
  const { farmId, syncStatus, animals, milkLogs, transactions } = farmData;

  const fileInputRef = useRef(null);
  const [restoring, setRestoring] = useState(false);

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setRestoring(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const count = await restoreFarmBackupJSON(farmId, parsed, user);
      toast.success(`Restored ${count} records into cloud workspace.`);
    } catch (err) {
      toast.error(err?.message || 'Invalid JSON backup file.');
    } finally {
      setRestoring(false);
      e.target.value = '';
    }
  }

  function handleBackupNow() {
    exportFarmBackupJSON(farmData, farmId);
    toast.success('Backup JSON file downloaded.');
  }

  return (
    <div className="space-y-3.5 pb-10">
      {/* Cloud Sync & Security Card matching screenshot */}
      <section className="flex items-start gap-3.5 rounded-2xl border border-[var(--border-color)] bg-white p-4 shadow-2xs">
        <Shield className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--primary)' }} />
        <div>
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            Shared Cloud Workspace &amp; Offline Queue
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
            Signed in as <strong>{user?.name}</strong>. Entries sync live across all 30–40 farm
            devices even if mobile signal drops temporarily. Status:{' '}
            <strong className="text-[var(--primary-text)]">
              {syncStatus === 'online'
                ? 'Online · Synced'
                : syncStatus === 'syncing'
                  ? 'Syncing...'
                  : syncStatus === 'offline'
                    ? 'Offline Queue'
                    : 'Authenticated (Local Ready)'}
            </strong>
          </p>
        </div>
      </section>

      {/* Live Snapshot Summary Card */}
      <section className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-white p-4 shadow-2xs">
        <div className="flex items-start gap-3">
          <Check className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--primary)' }} />
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Cloud Snapshot Ready</h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Workspace <span className="font-mono font-semibold">{farmId}</span> · {animals.length}{' '}
              animals · {milkLogs.length} milk logs · {transactions.length} finance entries
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleBackupNow}
          className="rounded-xl p-2 active:bg-black/5"
          style={{ color: 'var(--primary)' }}
          aria-label="Download backup"
        >
          <Download className="h-5 w-5" />
        </button>
      </section>

      {/* Primary Pill CTA + Outlined Pill CTA matching screenshot */}
      <button
        type="button"
        onClick={handleBackupNow}
        className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold text-white shadow-sm"
        style={{ backgroundColor: 'var(--primary)' }}
      >
        <Cloud className="h-4.5 w-4.5" />
        <span>Create backup now &amp; download (.json)</span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileSelect}
        className="hidden"
      />

      <button
        type="button"
        disabled={restoring}
        onClick={() => fileInputRef.current?.click()}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--primary)] bg-white py-3.5 text-sm font-bold"
        style={{ color: 'var(--primary-text)' }}
      >
        <History className="h-4.5 w-4.5" />
        <span>{restoring ? 'Restoring into cloud...' : 'Restore from a file (.json)'}</span>
      </button>
    </div>
  );
}
