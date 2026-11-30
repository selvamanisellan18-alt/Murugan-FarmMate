import React, { useEffect } from 'react';
import { Check, Globe, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function LanguageModal({ open, onClose }) {
  const { language, setLanguage } = useLanguage();

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    if (open) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const options = [
    {
      id: 'en',
      title: 'English',
      nativeTitle: 'English',
      subtitle: 'Default language across the farm app',
      badge: 'EN',
      badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    },
    {
      id: 'ta',
      title: 'Tamil',
      nativeTitle: 'தமிழ்',
      subtitle: 'தமிழ்நாடு கால்நடை & பால் பண்ணையாளர்கள்',
      badge: 'த',
      badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
    },
  ];

  return (
    <div
      className="no-print fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-[2px] transition-all sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl transition-all sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl shadow-2xs"
              style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
            >
              <Globe className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)] leading-tight">
                {language === 'ta' ? 'மொழியைத் தேர்ந்தெடுக்கவும்' : 'Choose Language'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {language === 'ta' ? 'பயன்பாட்டுக்கான மொழியை மாற்றவும்' : 'Select your preferred farm language'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 active:bg-slate-200 transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Options List */}
        <div className="mt-4 space-y-2.5">
          {options.map((opt) => {
            const isSelected = language === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setLanguage(opt.id);
                  onClose();
                }}
                className={`group flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition-all active:scale-[0.99] cursor-pointer ${
                  isSelected
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)]/35 ring-1 ring-[var(--primary)] shadow-xs'
                    : 'border-[var(--border-color)] bg-white hover:border-[var(--primary)]/40 hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-bold text-sm border shadow-2xs ${opt.badgeBg}`}
                  >
                    {opt.badge}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {opt.nativeTitle}
                      </span>
                      {opt.id === 'ta' && (
                        <span className="text-xs font-medium text-slate-400">
                          (Tamil)
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                      {opt.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center pl-3">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full border transition-all ${
                      isSelected
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-xs'
                        : 'border-slate-300 bg-white group-hover:border-slate-400'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Close Button / Bottom Confirmation */}
        <div className="mt-5 pt-3.5 border-t border-[var(--border-color)] flex items-center justify-between">
          <span className="text-[11px] text-[var(--text-muted)] font-medium">
            {language === 'ta' ? 'தானாகவே சேமிக்கப்படும்' : 'Changes apply immediately'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-5 py-2 text-xs font-bold text-white shadow-xs active:scale-95 transition-all cursor-pointer"
            style={{ backgroundColor: 'var(--primary)' }}
          >
            {language === 'ta' ? 'முடிந்தது' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
}
