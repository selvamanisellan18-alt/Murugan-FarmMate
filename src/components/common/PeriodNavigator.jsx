import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function PeriodNavigator({ label, onPrev, onNext }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-2 py-1.5 shadow-2xs">
      <button
        type="button"
        onClick={onPrev}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-black/5 active:bg-black/10"
        aria-label="Previous period"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <span className="text-sm font-semibold text-[var(--text-primary)]">{label}</span>
      <button
        type="button"
        onClick={onNext}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-black/5 active:bg-black/10"
        aria-label="Next period"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
