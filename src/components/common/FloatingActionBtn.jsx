import React from 'react';

export default function FloatingActionBtn({
  label,
  icon: Icon,
  onClick,
  variant = 'primary',
  className = '',
}) {
  const bgStyle =
    variant === 'accent'
      ? { backgroundColor: 'var(--accent)' }
      : variant === 'danger'
        ? { backgroundColor: 'var(--expense-color)' }
        : { backgroundColor: 'var(--primary)' };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`no-print flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform active:scale-95 ${className}`}
      style={bgStyle}
    >
      {Icon && <Icon className="h-4.5 w-4.5" />}
      {label && <span>{label}</span>}
    </button>
  );
}
