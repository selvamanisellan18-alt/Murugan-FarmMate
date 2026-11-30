import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { deleteReminder, toggleReminderDone } from '../../services/reminderService';
import FilterPills from '../../components/common/FilterPills';
import EmptyState from '../../components/common/EmptyState';
import FloatingActionBtn from '../../components/common/FloatingActionBtn';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { daysUntil, formatDisplayDate } from '../../utils/dateHelpers';

const HORIZON_OPTIONS = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 180, label: '6 months' },
];

const SOURCE_BADGE = {
  breeding: { label: 'Delivery', cls: 'bg-purple-100 text-purple-800' },
  health: { label: 'Vaccine / Vet', cls: 'bg-amber-100 text-amber-800' },
  custom: { label: 'Custom', cls: 'bg-sky-100 text-sky-800' },
};

export default function RemindersPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { reminders, farmId } = useFarmData();
  const toast = useToast();

  const [horizonDays, setHorizonDays] = useState(7);
  const [deleteId, setDeleteId] = useState(null);

  const filtered = useMemo(() => {
    return reminders
      .filter((r) => {
        const diff = daysUntil(r.dueDate);
        return diff === null || diff <= horizonDays;
      })
      .sort((a, b) => {
        if (Boolean(a.isDone) !== Boolean(b.isDone)) return a.isDone ? 1 : -1;
        return (a.dueDate || '').localeCompare(b.dueDate || '');
      });
  }, [reminders, horizonDays]);

  async function handleConfirmDelete() {
    const id = deleteId;
    setDeleteId(null);
    if (!id) return;
    try {
      await deleteReminder(farmId, id, user);
      toast.success('Reminder deleted.');
    } catch (err) {
      toast.error(err?.message || 'Could not delete reminder.');
    }
  }

  return (
    <div className="space-y-3 pb-24">
      <FilterPills options={HORIZON_OPTIONS} value={horizonDays} onChange={setHorizonDays} />

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All clear for this window"
          subtitle="Upcoming breeding deliveries, vaccinations, and custom reminders appear here automatically."
        />
      ) : (
        <div className="space-y-2.5 sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0">
          {filtered.map((rem) => {
            const diff = daysUntil(rem.dueDate);
            const isOverdue = !rem.isDone && diff !== null && diff < 0;
            const badge = SOURCE_BADGE[rem.sourceType] || SOURCE_BADGE.custom;

            return (
              <div
                key={rem.id}
                className={`flex items-start justify-between rounded-2xl border bg-white p-3.5 shadow-2xs ${
                  isOverdue ? 'border-rose-300' : 'border-[var(--border-color)]'
                } ${rem.isDone ? 'opacity-65' : ''}`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleReminderDone(farmId, rem.id, !rem.isDone, user)}
                    className="mt-0.5 text-[var(--primary-text)]"
                    aria-label="Toggle reminder done"
                  >
                    {rem.isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5 text-[var(--text-muted)]" />
                    )}
                  </button>

                  <div
                    onClick={() => navigate(`/reminders/${rem.id}`)}
                    className="min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-bold ${
                          rem.isDone
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {rem.title}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>

                    {rem.note && (
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">{rem.note}</p>
                    )}

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                      <span
                        className={`font-semibold ${
                          isOverdue ? 'text-rose-600' : 'text-[var(--primary-text)]'
                        }`}
                      >
                        {formatDisplayDate(rem.dueDate)}
                        {diff === 0 && !rem.isDone ? ' · Today' : ''}
                        {isOverdue ? ` · ${Math.abs(diff)}d overdue` : ''}
                      </span>
                      {rem.createdBy?.name && (
                        <span className="text-[10px] text-[var(--text-muted)]">
                          · by {rem.createdBy.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteId(rem.id)}
                  className="ml-2 rounded-lg p-1.5 text-rose-500 active:bg-rose-50"
                  aria-label="Delete reminder"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-20">
        <FloatingActionBtn
          icon={Plus}
          label="Custom reminder"
          onClick={() => navigate('/reminders/new')}
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Reminder"
        message="Remove this reminder?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
