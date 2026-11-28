import React from 'react';

export default function EmptyState({ icon: Icon, title, subtitle, action = null }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card)] px-6 py-10 text-center">
      {Icon && (
        <div
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary-text)' }}
        >
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
      {subtitle && <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">{subtitle}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
