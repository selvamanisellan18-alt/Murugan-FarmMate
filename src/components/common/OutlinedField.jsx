import React from 'react';

export function OutlinedBox({ label, children, className = '' }) {
  return (
    <div
      className={`relative rounded-xl border border-[#d4dad1] bg-white px-3.5 py-2.5 focus-within:border-[var(--primary)] ${className}`}
    >
      {label && (
        <span className="absolute -top-2 left-3 bg-white px-1 text-[11px] font-medium text-[var(--text-muted)]">
          {label}
        </span>
      )}
      {children}
    </div>
  );
}

export function OutlinedInput({ label, className = '', ...props }) {
  return (
    <OutlinedBox label={label} className={className}>
      <input
        {...props}
        className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
      />
    </OutlinedBox>
  );
}

export function OutlinedSelect({ label, children, className = '', ...props }) {
  return (
    <OutlinedBox label={label} className={className}>
      <select
        {...props}
        className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none"
      >
        {children}
      </select>
    </OutlinedBox>
  );
}

export function OutlinedTextarea({ label, className = '', ...props }) {
  return (
    <OutlinedBox label={label} className={className}>
      <textarea
        {...props}
        className="w-full resize-none bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
      />
    </OutlinedBox>
  );
}
