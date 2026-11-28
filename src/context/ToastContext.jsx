import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info', duration = 3200) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const toast = {
    success: (msg) => showToast(msg, 'success'),
    error: (msg) => showToast(msg, 'error', 4200),
    info: (msg) => showToast(msg, 'info'),
  };

  return (
    <ToastContext.Provider value={{ showToast, toast }}>
      {children}
      {/* Mobile-friendly floating toast stack */}
      <div className="no-print pointer-events-none fixed right-0 bottom-20 left-0 z-[100] mx-auto flex max-w-md flex-col gap-2 px-4 md:max-w-lg">
        {toasts.map((t) => {
          const styles =
            t.type === 'error'
              ? 'bg-rose-700 text-white'
              : t.type === 'success'
                ? 'bg-[#1B7A3D] text-white'
                : 'bg-gray-900 text-white';
          const Icon =
            t.type === 'error' ? AlertCircle : t.type === 'success' ? CheckCircle2 : Info;

          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center justify-between gap-2.5 rounded-2xl px-4 py-3 text-xs font-semibold shadow-xl ${styles}`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span className="leading-snug">{t.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="rounded-full p-1 hover:bg-white/15"
                aria-label="Close notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx.toast;
}
