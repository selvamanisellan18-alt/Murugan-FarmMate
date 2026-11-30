import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  LogOut,
  Palette,
  Settings,
  X,
  Languages,
} from 'lucide-react';
import {
  BackupIcon,
  CowIcon,
  FeedIcon,
  FinanceIcon,
  GoatIcon,
  RemindersIcon,
  ReportsIcon,
} from '../common/FarmIcons';
import ConfirmDialog from '../common/ConfirmDialog';
import LanguageModal from '../common/LanguageModal';
import { applyTheme, getSavedThemeId, THEME_PRESETS } from '../../config/theme';
import { useAuth } from '../../context/AuthContext';
import { useFarmData } from '../../context/FarmDataContext';
import { useLanguage } from '../../context/LanguageContext';
import { daysUntil } from '../../utils/dateHelpers';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', subtitle: 'Farm overview & alerts', icon: LayoutGrid },
  { to: '/dairy', label: 'Dairy Management', subtitle: 'Cattle & milk records', icon: CowIcon },
  { to: '/goats', label: 'Goat Management', subtitle: 'Breeding & batch sales', icon: GoatIcon },
  { to: '/feed', label: 'Feed Management', subtitle: 'Fodder & rations', icon: FeedIcon },
  { to: '/finance', label: 'Finance & Ledger', subtitle: 'Income & expenses', icon: FinanceIcon },
  { to: '/reminders', label: 'Reminders & Alerts', subtitle: 'Vaccination & breeding', icon: RemindersIcon, showBadge: true },
  { to: '/reports', label: 'Reports & Analytics', subtitle: 'Profit & production yield', icon: ReportsIcon },
  { to: '/settings', label: 'Settings & Profile', subtitle: 'Account & password', icon: Settings },
  { to: '/backup', label: 'Backup & Restore', subtitle: 'Cloud sync & protection', icon: BackupIcon },
];

export default function SideDrawer({ open, onClose, currentTheme, onThemeChange }) {
  const { user, logout } = useAuth();
  const { reminders } = useFarmData();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [langModalOpen, setLangModalOpen] = useState(false);

  const navItems = [
    { to: '/', label: t('dashboard'), subtitle: t('farmOverview'), icon: LayoutGrid },
    { to: '/dairy', label: t('dairyManagement'), subtitle: t('cattleAndMilkRecords'), icon: CowIcon },
    { to: '/goats', label: t('goatManagement'), subtitle: t('breedingAndBatchSales'), icon: GoatIcon },
    { to: '/feed', label: t('feedManagement'), subtitle: t('fodderAndRations'), icon: FeedIcon },
    { to: '/finance', label: t('financeAccounts'), subtitle: t('incomeAndExpenses'), icon: FinanceIcon },
    { to: '/reminders', label: t('remindersAlerts'), subtitle: t('vaccinationAndBreeding'), icon: RemindersIcon, showBadge: true },
    { to: '/reports', label: t('reportsAnalytics'), subtitle: t('profitAndYield'), icon: ReportsIcon },
    { to: '/settings', label: t('settingsProfile'), subtitle: t('accountAndPassword'), icon: Settings },
    { to: '/backup', label: t('backupRestore'), subtitle: t('cloudSyncProtection'), icon: BackupIcon },
  ];

  const dueCount = (reminders || []).filter((r) => {
    if (r.isDone) return false;
    const diff = daysUntil(r.dueDate);
    return diff !== null && diff <= 7;
  }).length;

  function handleLogoutClick() {
    setShowLogoutConfirm(true);
  }

  async function handleConfirmLogout() {
    setShowLogoutConfirm(false);
    onClose();
    await logout();
    navigate('/login');
  }

  if (!open) return null;

  const initial = (user?.name || user?.email || 'M')[0].toUpperCase();

  return (
    <div className="no-print fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
        {/* Natural, professional Drawer Header */}
        <div
          className="px-5 pt-6 pb-5 text-white"
          style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)',
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full overflow-hidden bg-white shadow-md ring-2 ring-white/50">
                <img
                  src="/icons/farmmate-logo.jpg?v=3"
                  alt="Murugan FarmMate"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-white tracking-tight leading-snug">
                  Murugan FarmMate
                </h2>
                <p className="text-xs text-white/80 font-medium">Dairy & Goat Farm</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-white/80 active:bg-white/15"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Clean User Profile Card with Avatar / Photo */}
          <div
            onClick={() => {
              onClose();
              navigate('/settings');
            }}
            className="mt-4 flex cursor-pointer items-center gap-3 rounded-2xl bg-white/15 p-3 backdrop-blur-xs transition hover:bg-white/20 active:scale-[0.99]"
            title="Manage Profile & Settings"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user?.name || 'User'}
                className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-white/80 shadow-sm"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white font-bold text-emerald-900 shadow-sm text-sm">
                {initial}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-white capitalize leading-tight">
                {user?.name || 'Farm Member'}
              </div>
              <div className="truncate text-xs font-normal text-white/80 mt-0.5">
                {user?.email || 'Active Workspace'}
              </div>
            </div>
            <div className="text-white/70 hover:text-white">
              <Settings className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Navigation Links with soft icon boxes & subtitles */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3">
          <ul className="space-y-1">
            {navItems.map(({ to, label, subtitle, icon: Icon, showBadge }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-2.5 py-2.5 transition-colors ${
                      isActive ? 'bg-[var(--primary)]/10' : 'hover:bg-slate-50'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                            isActive
                              ? 'bg-[var(--primary)] text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="min-w-0">
                          <span
                            className={`block truncate text-sm ${
                              isActive
                                ? 'font-bold text-[var(--primary-text)]'
                                : 'font-semibold text-[var(--text-primary)]'
                            }`}
                          >
                            {label}
                          </span>
                          <span
                            className={`block truncate text-[11px] ${
                              isActive ? 'text-[var(--primary-text)]' : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {subtitle}
                          </span>
                        </span>
                      </span>
                      {showBadge && dueCount > 0 && (
                        <span
                          className="ml-2 shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold text-white"
                          style={{ backgroundColor: 'var(--accent)' }}
                        >
                          {dueCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Clean, natural Footer */}
        <div className="border-t border-gray-100 p-4 space-y-3">
          {/* Choose Language Button in Drawer */}
          <button
            type="button"
            onClick={() => setLangModalOpen(true)}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 text-left transition-all hover:bg-slate-100 hover:border-slate-300 active:scale-[0.99] cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white shadow-2xs font-bold text-xs"
                style={{ backgroundColor: 'var(--primary)' }}
              >
                <Languages className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--text-primary)] truncate">
                  {language === 'ta' ? 'மொழியைத் தேர்ந்தெடுக்கவும்' : 'Choose Language'}
                </div>
                <div className="text-[10px] text-[var(--text-muted)] truncate">
                  {language === 'ta' ? 'தமிழ்நாடு பண்ணை (Tamil Active)' : 'English (Primary)'}
                </div>
              </div>
            </div>
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] border border-slate-200 shadow-2xs">
              {language === 'ta' ? 'தமிழ்' : 'English'}
            </span>
          </button>

          {/* Theme Color Selector */}
          <div className="flex items-center justify-between px-1">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <Palette className="h-4 w-4 text-[var(--primary)]" />
              <span>Theme</span>
            </span>
            <div className="flex items-center gap-2.5">
              {Object.values(THEME_PRESETS).map((t) => {
                const isSelected = (currentTheme || getSavedThemeId()) === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      applyTheme(t.id);
                      if (onThemeChange) onThemeChange(t.id);
                    }}
                    className={`h-6 w-6 rounded-full transition-all cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-offset-2 ring-[var(--primary)] scale-110 shadow-xs'
                        : 'hover:scale-105 opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: t.primary }}
                    title={t.name}
                    aria-label={`Select ${t.name} theme`}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogoutClick}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 active:scale-[0.99] transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>{t('logout', 'Sign Out')}</span>
          </button>
        </div>
      </aside>

      <ConfirmDialog
        open={showLogoutConfirm}
        title="Sign Out of Murugan FarmMate?"
        message="Are you sure you want to sign out of your account? You will need to enter your email and password to access the farm workspace again."
        confirmLabel="Yes, Sign Out"
        cancelLabel="Stay Signed In"
        icon={LogOut}
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />

      {/* Language Bottom Sheet / Modal */}
      <LanguageModal
        open={langModalOpen}
        onClose={() => setLangModalOpen(false)}
      />
    </div>
  );
}
