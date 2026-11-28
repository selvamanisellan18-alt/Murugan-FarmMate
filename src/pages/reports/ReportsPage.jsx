import React, { useMemo, useState } from 'react';
import { Calendar, Download, FileSpreadsheet, FileText } from 'lucide-react';
import { useFarmData } from '../../context/FarmDataContext';
import { useToast } from '../../context/ToastContext';
import FilterPills from '../../components/common/FilterPills';
import PeriodNavigator from '../../components/common/PeriodNavigator';
import {
  formatCurrency,
  formatMonthYear,
  getCurrentMonthISO,
  shiftMonth,
} from '../../utils/dateHelpers';
import { exportFinanceCSV, exportMilkCSV, printReportPDF } from '../../utils/exportHelpers';

export default function ReportsPage() {
  const { milkLogs, transactions } = useFarmData();
  const toast = useToast();

  const [periodMode, setPeriodMode] = useState('Month');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthISO());
  const [selectedYear, setSelectedYear] = useState(Number(getCurrentMonthISO().slice(0, 4)));

  const prefix = periodMode === 'Month' ? selectedMonth : String(selectedYear);
  const periodLabel =
    periodMode === 'Month' ? formatMonthYear(selectedMonth) : String(selectedYear);

  const periodMilk = useMemo(
    () => milkLogs.filter((m) => String(m.date || '').startsWith(prefix)),
    [milkLogs, prefix]
  );

  const periodTxns = useMemo(
    () => transactions.filter((t) => String(t.date || '').startsWith(prefix)),
    [transactions, prefix]
  );

  const metrics = useMemo(() => {
    let cowMilk = 0;
    let goatMilk = 0;
    let milkRevenue = 0;

    for (const m of periodMilk) {
      const l = Number(m.totalLitres || 0);
      if (String(m.species).toLowerCase() === 'goat') goatMilk += l;
      else cowMilk += l;
      milkRevenue += Number(m.totalAmount || 0);
    }

    let income = 0;
    let expense = 0;
    const byCategory = new Map();
    for (const t of periodTxns) {
      const amt = Number(t.amount || 0);
      if (t.type === 'expense') expense += amt;
      else income += amt;
      const key = `${t.type}__${t.category}`;
      const existing = byCategory.get(key) || {
        type: t.type,
        category: t.category,
        total: 0,
        count: 0,
      };
      existing.total += amt;
      existing.count += 1;
      byCategory.set(key, existing);
    }

    return {
      cowMilk: Number(cowMilk.toFixed(1)),
      goatMilk: Number(goatMilk.toFixed(1)),
      totalMilk: Number((cowMilk + goatMilk).toFixed(1)),
      milkRevenue,
      income,
      expense,
      profit: income - expense,
      categoryBreakdown: Array.from(byCategory.values()).sort((a, b) => b.total - a.total),
    };
  }, [periodMilk, periodTxns]);

  function handleExportPDF() {
    printReportPDF({
      title: 'Farm Milk & Profit Report',
      periodLabel,
      summaryRows: [
        { label: 'Total Milk', value: `${metrics.totalMilk} L (Cow ${metrics.cowMilk} L - Goat ${metrics.goatMilk} L)` },
        { label: 'Total Income', value: formatCurrency(metrics.income) },
        { label: 'Net Profit', value: `${formatCurrency(metrics.profit)} (Exp: ${formatCurrency(metrics.expense)})` },
      ],
      tableHeaders: ['Type', 'Category', 'Entries', 'Total Amount'],
      tableRows: metrics.categoryBreakdown.map((c) => [
        c.type === 'expense' ? 'Expense' : 'Income',
        c.category,
        String(c.count),
        formatCurrency(c.total),
      ]),
    });
    toast.success('PDF report downloaded.');
  }

  return (
    <div className="space-y-4 pb-10">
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

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[var(--border-color)] bg-white p-4 shadow-2xs">
          <div className="text-xs text-[var(--text-muted)]">Total Milk ({periodLabel})</div>
          <div className="mt-1 text-xl font-bold text-[var(--primary-text)]">
            {metrics.totalMilk} L
          </div>
          <div className="mt-1 text-[11px] text-[var(--text-muted)]">
            Cow {metrics.cowMilk} L · Goat {metrics.goatMilk} L
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-color)] bg-white p-4 shadow-2xs">
          <div className="text-xs text-[var(--text-muted)]">Net Profit</div>
          <div
            className={`mt-1 text-xl font-bold ${
              metrics.profit >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {formatCurrency(metrics.profit)}
          </div>
          <div className="mt-1 text-[11px] text-[var(--text-muted)]">
            In {formatCurrency(metrics.income)} · Out {formatCurrency(metrics.expense)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => {
            exportMilkCSV(periodMilk, periodLabel);
            toast.success('Milk CSV downloaded.');
          }}
          className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border-color)] bg-white p-3 text-xs font-semibold text-[var(--text-primary)] shadow-2xs active:bg-black/[0.02]"
        >
          <FileSpreadsheet className="h-5 w-5 text-emerald-700" />
          <span>Milk CSV</span>
        </button>

        <button
          type="button"
          onClick={() => {
            exportFinanceCSV(periodTxns, periodLabel);
            toast.success('Finance CSV downloaded.');
          }}
          className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border-color)] bg-white p-3 text-xs font-semibold text-[var(--text-primary)] shadow-2xs active:bg-black/[0.02]"
        >
          <Download className="h-5 w-5 text-sky-700" />
          <span>Finance CSV</span>
        </button>

        <button
          type="button"
          onClick={handleExportPDF}
          className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--border-color)] bg-white p-3 text-xs font-semibold text-[var(--text-primary)] shadow-2xs active:bg-black/[0.02]"
        >
          <FileText className="h-5 w-5 text-amber-700" />
          <span>Export PDF</span>
        </button>
      </div>

      <div className="rounded-2xl border border-[var(--border-color)] bg-white p-4 shadow-2xs">
        <h3 className="text-sm font-bold text-[var(--text-primary)]">
          Category Breakdown ({periodLabel})
        </h3>
        {metrics.categoryBreakdown.length === 0 ? (
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            No transactions recorded in this period.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[var(--border-color)]">
            {metrics.categoryBreakdown.map((item) => (
              <li
                key={`${item.type}_${item.category}`}
                className="flex items-center justify-between py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">{item.category}</span>
                  <span className="ml-2 text-[11px] text-[var(--text-muted)]">
                    ({item.count} {item.count === 1 ? 'entry' : 'entries'})
                  </span>
                </div>
                <span
                  className={`font-bold ${
                    item.type === 'expense' ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                >
                  {item.type === 'expense' ? '-' : '+'}
                  {formatCurrency(item.total)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
