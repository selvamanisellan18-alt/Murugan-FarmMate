import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { deleteBreedingRecord } from '../../services/breedingService';
import EmptyState from '../../components/common/EmptyState';
import FloatingActionBtn from '../../components/common/FloatingActionBtn';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDisplayDate } from '../../utils/dateHelpers';

const STATUS_BADGE = {
  Pending: 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-sky-100 text-sky-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Failed: 'bg-rose-100 text-rose-800',
};

export default function BreedingList({ species = 'Cow' }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { breeding, farmId } = useFarmData();
  const toast = useToast();
  const basePath = species === 'Goat' ? '/goats' : '/dairy';
  const [deleteId, setDeleteId] = useState(null);

  const records = useMemo(
    () =>
      breeding
        .filter((r) => (r.species || 'Cow') === species)
        .sort((a, b) => (b.matingDate || '').localeCompare(a.matingDate || '')),
    [breeding, species]
  );

  async function handleConfirmDelete() {
    const id = deleteId;
    setDeleteId(null);
    if (!id) return;
    try {
      await deleteBreedingRecord(farmId, id, user);
      toast.success('Breeding record deleted.');
    } catch (err) {
      toast.error(err?.message || 'Could not delete breeding record.');
    }
  }

  return (
    <div className="space-y-3 pb-24">
      {records.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No breeding records yet."
          subtitle={`Gestation auto-calculates +${species === 'Goat' ? '150' : '283'} days and creates a delivery reminder.`}
        />
      ) : (
        <div className="space-y-2.5 sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0">
          {records.map((rec) => (
            <div
              key={rec.id}
              onClick={() => navigate(`${basePath}/breeding/${rec.id}`)}
              className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border-color)] bg-white p-3.5 shadow-2xs"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-bold text-[var(--primary-text)]">
                    #{rec.animalTag || 'Animal'}
                  </span>
                  <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                    {rec.method}
                  </span>
                </div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  Mated: {formatDisplayDate(rec.matingDate)} · Due:{' '}
                  <span className="font-semibold text-[var(--text-primary)]">
                    {formatDisplayDate(rec.expectedDeliveryDate)}
                  </span>
                </div>
                {rec.sireId && (
                  <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    Sire: {rec.sireId}
                  </div>
                )}
                {rec.createdBy?.name && (
                  <div className="mt-1 text-[10px] text-[var(--text-muted)]">
                    Added by {rec.createdBy.name}
                  </div>
                )}
              </div>

              <div className="ml-2 flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    STATUS_BADGE[rec.status] || 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {rec.status}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteId(rec.id);
                  }}
                  className="rounded-lg p-1.5 text-rose-500 active:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-20">
        <FloatingActionBtn
          icon={Plus}
          label="Breeding record"
          onClick={() => navigate(`${basePath}/breeding/new`)}
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Breeding Record"
        message="Remove this breeding record and its linked reminder?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
