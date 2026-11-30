import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Syringe, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { deleteHealthRecord } from '../../services/healthService';
import EmptyState from '../../components/common/EmptyState';
import FloatingActionBtn from '../../components/common/FloatingActionBtn';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatCurrency, formatDisplayDate } from '../../utils/dateHelpers';

export default function HealthList({ species = 'Cow' }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { health, farmId } = useFarmData();
  const toast = useToast();
  const basePath = species === 'Goat' ? '/goats' : '/dairy';
  const [deleteId, setDeleteId] = useState(null);

  const records = useMemo(
    () =>
      health
        .filter((h) => (h.species || 'Cow') === species)
        .sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    [health, species]
  );

  async function handleConfirmDelete() {
    const id = deleteId;
    setDeleteId(null);
    if (!id) return;
    try {
      await deleteHealthRecord(farmId, id, user);
      toast.success('Health record deleted.');
    } catch (err) {
      toast.error(err?.message || 'Could not delete health record.');
    }
  }

  return (
    <div className="space-y-3 pb-24">
      {records.length === 0 ? (
        <EmptyState
          icon={Syringe}
          title="No vaccinations or treatments recorded."
          subtitle="Tap + Health record below to log vaccinations, treatments & due reminders."
        />
      ) : (
        <div className="space-y-2.5 sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0">
          {records.map((rec) => (
            <div
              key={rec.id}
              onClick={() => navigate(`${basePath}/health/${rec.id}`)}
              className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border-color)] bg-white p-3.5 shadow-2xs"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-bold text-[var(--primary-text)]">
                    #{rec.animalTag || 'Herd'}
                  </span>
                  <span className="text-xs font-bold text-[var(--accent)]">{rec.type}</span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {formatDisplayDate(rec.date)}
                  </span>
                </div>
                <div className="mt-1 truncate text-sm font-semibold text-[var(--text-primary)]">
                  {rec.description || rec.medicineDose || rec.type}
                </div>
                {rec.nextDueDate && (
                  <div className="mt-0.5 text-[11px] font-medium text-amber-700">
                    Next due: {formatDisplayDate(rec.nextDueDate)}
                  </div>
                )}
                {rec.createdBy?.name && (
                  <div className="mt-1 text-[10px] text-[var(--text-muted)]">
                    Added by {rec.createdBy.name}
                  </div>
                )}
              </div>

              <div className="ml-2 flex items-center gap-2">
                {Number(rec.cost) > 0 && (
                  <span className="text-xs font-bold text-rose-600">
                    {formatCurrency(rec.cost)}
                  </span>
                )}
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
          label="Health record"
          onClick={() => navigate(`${basePath}/health/new`)}
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Health Record"
        message="Remove this health record and its linked expense/reminder?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
