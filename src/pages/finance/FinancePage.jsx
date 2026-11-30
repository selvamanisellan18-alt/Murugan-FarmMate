import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Inbox, Minus, Plus } from 'lucide-react';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import FilterPills from '../../components/common/FilterPills';
import PeriodNavigator from '../../components/common/PeriodNavigator';
import EmptyState from '../../components/common/EmptyState';
import FloatingActionBtn from '../../components/common/FloatingActionBtn';
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthYear,
  getCurrentMonthISO,
  shiftMonth,
} from '../../utils/dateHelpers';
import { exportFinanceCSV } from '../../utils/exportHelpers';

export default function FinancePage({ registerExport }) {
  const navigate = useNavigate();
  const { transactions } = useFarmData();
  const toast = useToast();

  const [scope, setScope] = useState('All');
  const [periodMode, setPeriodMode] = useState('Month');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthISO());
  const [selectedYear, setSelectedYear] = useState(Number(getCurrentMonthISO().slice(0, 4)));

  const filtered = useMemo(() => {
    return transactions
      .filter((t) => {
        if (scope === 'All') return true;
        return (t.belongsTo || 'Whole farm') === scope;
      })
      .filter((t) => {
        if (periodMode === 'Month') {
          return String(t.date || '').startsWith(selectedMonth);
        }
        return String(t.date || '').startsWith(String(selectedYear));
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [transactions, scope, periodMode, selectedMonth, selectedYear]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of filtered) {
      const amt = Number(t.amount || 0);
      if (t.type === 'expense') expense += amt;
      else income += amt;
    }
    return { income, expense, profit: income - expense };
  }, [filtered]);

  const periodLabel =
    periodMode === 'Month' ? formatMonthYear(selectedMonth) : String(selectedYear);

  useEffect(() => {
    if (!registerExport) return;
    registerExport(() => () => {
      exportFinanceCSV(filtered, periodLabel);
      toast.success('Finance CSV downloaded.');
    });
    return () => registerExport(null);
  }, [registerExport, filtered, periodLabel, toast]);

  return (
    <div className="space-y-3 pb-28">
      <FilterPills options={['All', 'Cows', 'Goats']} value={scope} onChange={setScope} />

      <FilterPills
        options={[
          { value: 'Month', label: 'Month', icon: Calendar },
          { value: 'Year', label: 'Year', icon: Calendar },
        ]}
        value={periodMode}
        onChange={setPeriodMode}
      />

      <PeriodNavigator
        label={periodLabel}
        onPrev={() =>
          periodMode === 'Month'
            ? setSelectedMonth((m) => shiftMonth(m, -1))
            : setSelectedYear((y) => y - 1)
        }
        onNext={() =>
          periodMode === 'Month'
            ? setSelectedMonth((m) => shiftMonth(m, 1))
            : setSelectedYear((y) => y + 1)
        }
      />

      {/* Summary Card: Income | Expense | Profit with subtle vertical dividers */}
      <div className="grid grid-cols-3 divide-x divide-[#e6ebe4] rounded-2xl border border-[var(--border-color)] bg-white py-3.5 text-center shadow-2xs">
        <div className="px-2">
          <div className="text-[11px] font-medium text-[var(--text-muted)]">Income</div>
          <div className="mt-0.5 text-sm font-bold text-emerald-700">
            {formatCurrency(summary.income)}
          </div>
        </div>
        <div className="px-2">
          <div className="text-[11px] font-medium text-[var(--text-muted)]">Expense</div>
          <div className="mt-0.5 text-sm font-bold text-rose-600">
            {formatCurrency(summary.expense)}
          </div>
        </div>
        <div className="px-2">
          <div className="text-[11px] font-medium text-[var(--text-muted)]">Profit</div>
          <div
            className={`mt-0.5 text-sm font-bold ${
              summary.profit >= 0 ? 'text-[var(--primary-text)]' : 'text-rose-600'
            }`}
          >
            {formatCurrency(summary.profit)}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={`No entries this ${periodMode.toLowerCase()}`}
          subtitle="Tap + Income or - Expense below to log farm transactions."
        />
      ) : (
        <div className="space-y-2 sm:grid sm:grid-cols-2 sm:gap-3 sm:space-y-0">
          {filtered.map((txn) => {
            const isExpense = txn.type === 'expense';
            return (
              <button
                key={txn.id}
                type="button"
                onClick={() => navigate(`/finance/entry/${txn.id}`)}
                className="flex w-full items-center justify-between rounded-2xl border border-[var(--border-color)] bg-white p-3.5 text-left shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {txn.category}
                    </span>
                    <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                      {txn.belongsTo || 'Whole farm'}
                    </span>
                  </div>
                  {txn.note && (
                    <div className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                      {txn.note}
                    </div>
                  )}
                  <div className="mt-1 flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
                    <span>{formatDisplayDate(txn.date)}</span>
                    {txn.createdBy?.name && (
                      <>
                        <span>·</span>
                        <span>by {txn.createdBy.name}</span>
                      </>
                    )}
                  </div>
                </div>

                <span
                  className={`ml-3 shrink-0 text-sm font-bold ${
                    isExpense ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                >
                  {isExpense ? '-' : '+'}
                  {formatCurrency(txn.amount)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Vertically stacked + Income (green) and - Expense (red) matching screenshot */}
      <div className="fixed right-4 bottom-5 sm:right-6 sm:bottom-6 z-20 flex flex-col items-end gap-2.5">
        <FloatingActionBtn
          icon={Plus}
          label="Income"
          onClick={() => navigate('/finance/entry/new?type=income')}
        />
        <FloatingActionBtn
          icon={Minus}
          label="Expense"
          variant="danger"
          onClick={() => navigate('/finance/entry/new?type=expense')}
        />
      </div>
    </div>
  );
}
