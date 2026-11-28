import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Menu } from 'lucide-react';
import { useFarmData } from '../../context/FarmDataContext';
import { daysUntil } from '../../utils/dateHelpers';

export default function AppHeader({
  title = 'Murugan FarmMate',
  showBack = false,
  isHome = false,
  onBack,
  onMenuClick,
  rightAction = null,
}) {
  const navigate = useNavigate();
  const { reminders, syncStatus } = useFarmData();

  const dueCount = (reminders || []).filter((r) => {
    if (r.isDone) return false;
    const diff = daysUntil(r.dueDate);
    return diff !== null && diff <= 7;
  }).length;

  const syncDot = {
    online: 'bg-emerald-300',
    syncing: 'bg-amber-300 animate-pulse',
    offline: 'bg-rose-400',
    demo: 'bg-emerald-300',
  }[syncStatus] || 'bg-emerald-300';

  return (
    <header
      className="no-print sticky top-0 z-30 text-white"
      style={{ backgroundColor: 'var(--primary)' }}
    >
      <div className="mx-auto flex h-14 max-w-md items-center justify-between px-3 md:max-w-3xl lg:max-w-5xl">
        <div className="flex min-w-0 items-center gap-2.5">
          {showBack ? (
            <button
              type="button"
              onClick={onBack || (() => navigate(-1))}
              className="flex h-10 w-10 items-center justify-center rounded-full active:bg-white/15"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onMenuClick}
              className="flex h-10 w-10 items-center justify-center rounded-full active:bg-white/15"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          <div className="flex min-w-0 items-center gap-2.5">
            {isHome && (
              <img
                src="/icons/farmmate-logo.jpg?v=2"
                alt="Murugan FarmMate"
                className="h-9 w-9 shrink-0 rounded-full bg-white object-cover ring-1 ring-white/50 shadow-xs"
              />
            )}
            <h1 className="truncate text-base font-bold tracking-tight">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {rightAction}

          {isHome && (
            <button
              type="button"
              onClick={() => navigate('/reminders')}
              className="relative flex h-10 w-10 items-center justify-center rounded-full active:bg-white/15"
              aria-label="Reminders"
            >
              <Bell className="h-5 w-5" />
              <span className={`absolute top-2 left-2 h-2 w-2 rounded-full ${syncDot}`} />
              {dueCount > 0 && (
                <span
                  className="absolute top-1 right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {dueCount > 99 ? '99+' : dueCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
