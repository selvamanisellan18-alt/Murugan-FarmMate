import React from 'react';

export default function FilterPills({ options, value, onChange, className = '' }) {
  return (
    <div
      className={`grid w-full overflow-hidden rounded-full border border-[#d4dad1] bg-white ${className}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt, idx) => {
        const optValue = typeof opt === 'string' ? opt : opt.value;
        const optLabel = typeof opt === 'string' ? opt : opt.label;
        const Icon = typeof opt === 'object' ? opt.icon : null;
        const active = value === optValue;
        return (
          <button
            key={optValue}
            type="button"
            onClick={() => onChange(optValue)}
            className={`flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition-colors ${
              idx > 0 ? 'border-l border-[#e6ebe4]' : ''
            } ${active ? 'text-white' : 'text-[var(--primary-text)] hover:bg-black/[0.03]'}`}
            style={active ? { backgroundColor: 'var(--primary)' } : undefined}
          >
            {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
            <span className="truncate">{optLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
