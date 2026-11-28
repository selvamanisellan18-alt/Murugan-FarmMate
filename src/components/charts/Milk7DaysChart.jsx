import React, { useMemo } from 'react';
import { formatCurrency, getLast7Days } from '../../utils/dateHelpers';

export default function Milk7DaysChart({ milkLogs = [] }) {
  const days = useMemo(() => getLast7Days(), []);

  const chartData = useMemo(() => {
    const byDate = new Map(
      days.map((d) => [d.iso, { ...d, cowLitres: 0, goatLitres: 0, income: 0 }])
    );

    for (const log of milkLogs) {
      const bucket = byDate.get(log.date);
      if (!bucket) continue;
      const litres = Number(log.totalLitres || 0);
      const amount = Number(log.totalAmount || 0);
      if (String(log.species).toLowerCase() === 'goat') {
        bucket.goatLitres += litres;
      } else {
        bucket.cowLitres += litres;
      }
      bucket.income += amount;
    }

    return Array.from(byDate.values());
  }, [days, milkLogs]);

  const totals = useMemo(() => {
    let litres = 0;
    let income = 0;
    let maxDay = 0;
    for (const d of chartData) {
      const daySum = d.cowLitres + d.goatLitres;
      litres += daySum;
      income += d.income;
      if (daySum > maxDay) maxDay = daySum;
    }
    return {
      litres: Number(litres.toFixed(1)),
      income,
      maxDay: maxDay > 0 ? maxDay : 10,
    };
  }, [chartData]);

  return (
    <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-[var(--text-primary)]">Milk — Last 7 Days</h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {totals.litres} L milk · {formatCurrency(totals.income)} income
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-medium text-[var(--text-secondary)]">
          <span className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-xs"
              style={{ backgroundColor: 'var(--cow-color)' }}
            />
            Cow
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-xs"
              style={{ backgroundColor: 'var(--goat-color)' }}
            />
            Goat
          </span>
        </div>
      </div>

      {/* 7-Day Column Bars */}
      <div className="mt-4 grid grid-cols-7 items-end gap-2 pt-2">
        {chartData.map((d) => {
          const total = d.cowLitres + d.goatLitres;
          const cowPct = Math.round((d.cowLitres / totals.maxDay) * 100);
          const goatPct = Math.round((d.goatLitres / totals.maxDay) * 100);

          return (
            <div key={d.iso} className="flex flex-col items-center gap-1.5">
              <span className="text-[10px] font-medium text-[var(--text-muted)]">
                {total > 0 ? `${total.toFixed(0)}L` : '0'}
              </span>
              <div className="flex h-24 w-full max-w-7 flex-col justify-end overflow-hidden rounded-t-md bg-black/5">
                {d.goatLitres > 0 && (
                  <div
                    className="w-full transition-all"
                    style={{
                      height: `${Math.max(goatPct, 6)}%`,
                      backgroundColor: 'var(--goat-color)',
                    }}
                    title={`${d.shortDay} Goat: ${d.goatLitres} L`}
                  />
                )}
                {d.cowLitres > 0 && (
                  <div
                    className="w-full transition-all"
                    style={{
                      height: `${Math.max(cowPct, 6)}%`,
                      backgroundColor: 'var(--cow-color)',
                    }}
                    title={`${d.shortDay} Cow: ${d.cowLitres} L`}
                  />
                )}
              </div>
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                {d.shortDay}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
