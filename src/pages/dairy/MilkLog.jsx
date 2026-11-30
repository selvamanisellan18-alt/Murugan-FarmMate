import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Droplet, ListOrdered, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import { deleteMilkLog } from '../../services/milkService';
import FilterPills from '../../components/common/FilterPills';
import PeriodNavigator from '../../components/common/PeriodNavigator';
import EmptyState from '../../components/common/EmptyState';
import FloatingActionBtn from '../../components/common/FloatingActionBtn';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import {
  addDays,
  formatCurrency,
  formatDisplayDate,
  formatMonthYear,
  getCurrentMonthISO,
  getTodayISO,
  shiftMonth,
} from '../../utils/dateHelpers';

export default function MilkLog({ species = 'Cow' }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { milkLogs, farmId } = useFarmData();
  const toast = useToast();

  const [viewMode, setViewMode] = useState('Day');
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthISO());
  const [deleteId, setDeleteId] = useState(null);

  const basePath = species === 'Goat' ? '/goats' : '/dairy';

  const filteredLogs = useMemo(() => {
    return milkLogs
      .filter((m) => (m.species || 'Cow') === species)
      .filter((m) =>
        viewMode === 'Day'
          ? m.date === selectedDate
          : String(m.date || '').startsWith(selectedMonth)
      )
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [milkLogs, species, viewMode, selectedDate, selectedMonth]);

  const summary = useMemo(() => {
    return filteredLogs.reduce(
      (acc, m) => {
        acc.morning += Number(m.morningLitres || 0);
        acc.evening += Number(m.eveningLitres || 0);
        acc.total += Number(m.totalLitres || 0);
        acc.amount += Number(m.totalAmount || 0);
        return acc;
      },
      { morning: 0, evening: 0, total: 0, amount: 0 }
    );
  }, [filteredLogs]);

  async function handleConfirmDelete() {
    const id = deleteId;
    setDeleteId(null);
    if (!id) return;
    try {
      await deleteMilkLog(farmId, id, user);
      toast.success('Milk log deleted.');
    } catch (err) {
      toast.error(err?.message || 'Failed to delete milk log.');
    }
  }

  return (
    <div className="space-y-3 pb-28">
      <FilterPills
        options={[
          { value: 'Day', label: 'Day', icon: Calendar },
          { value: 'Month', label: 'Month', icon: Calendar },
        ]}
        value={viewMode}
        onChange={setViewMode}
      />

      <PeriodNavigator
        label={viewMode === 'Day' ? formatDisplayDate(selectedDate) : formatMonthYear(selectedMonth)}
        onPrev={() =>
          viewMode === 'Day'
            ? setSelectedDate((d) => addDays(d, -1))
            : setSelectedMonth((m) => shiftMonth(m, -1))
        }
        onNext={() =>
          viewMode === 'Day'
            ? setSelectedDate((d) => addDays(d, 1))
            : setSelectedMonth((m) => shiftMonth(m, 1))
        }
      />

      {filteredLogs.length > 0 && (
        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[var(--border-color)] bg-white p-3 text-center shadow-2xs">
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Morning</div>
            <div className="text-sm font-bold text-[var(--text-primary)]">
              {summary.morning.toFixed(1)} L
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Evening</div>
            <div className="text-sm font-bold text-[var(--text-primary)]">
              {summary.evening.toFixed(1)} L
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Total / Income</div>
            <div className="text-sm font-bold text-emerald-700">
              {summary.total.toFixed(1)} L · {formatCurrency(summary.amount)}
            </div>
          </div>
        </div>
      )}

      {filteredLogs.length === 0 ? (
        <EmptyState
          icon={Droplet}
          title="No milk recorded for this day."
          subtitle={`Tap "Daily total" to enter the morning and evening total for all ${species.toLowerCase()}s.`}
        />
      ) : (
        <div className="space-y-2.5 sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              onClick={() => navigate(`${basePath}/milk/${log.id}`)}
              className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border-color)] bg-white p-3.5 shadow-2xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)]">
                    {log.animalTag ? `#${log.animalTag}` : `All ${species}s`}
                  </span>
                  <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--primary-text)]">
                    {formatDisplayDate(log.date)}
                  </span>
                </div>
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  AM: {log.morningLitres} L · PM: {log.eveningLitres} L
                </div>
                {log.createdBy?.name && (
                  <div className="mt-1 text-[10px] text-[var(--text-muted)]">
                    Entered by {log.createdBy.name}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="text-right">
                  <div className="text-sm font-bold text-[var(--text-primary)]">
                    {log.totalLitres} L
                  </div>
                  <div className="text-xs font-semibold text-emerald-700">
                    {formatCurrency(log.totalAmount)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteId(log.id);
                  }}
                  className="rounded-lg p-1.5 text-rose-500 active:bg-rose-50"
                  aria-label="Delete milk log"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Vertically stacked FABs matching screenshot */}
      <div className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-20 flex flex-col items-end gap-2.5">
        <button
          type="button"
          onClick={() => navigate(`${basePath}/milk/new?mode=individual&date=${selectedDate}`)}
          className="no-print flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg active:scale-95"
          style={{ backgroundColor: 'var(--primary)' }}
          aria-label="Individual animal milk"
          title="Individual animal milk"
        >
          <ListOrdered className="h-5 w-5" />
        </button>
        <FloatingActionBtn
          icon={Droplet}
          label="Daily total"
          onClick={() => navigate(`${basePath}/milk/new?mode=all&date=${selectedDate}`)}
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Milk Log"
        message="Delete this milk log and its linked finance income entry?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
