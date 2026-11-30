import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Settings,
} from 'lucide-react';
import {
  BackupIcon,
  CowIcon,
  FeedIcon,
  FinanceIcon,
  GoatIcon,
  RemindersIcon,
  ReportsIcon,
} from '../components/common/FarmIcons';
import { useFarmData } from '../context/FarmDataContext';
import { useLanguage } from '../context/LanguageContext';
import Milk7DaysChart from '../components/charts/Milk7DaysChart';
import {
  formatCurrency,
  formatDisplayDate,
  getCurrentMonthISO,
  getTodayISO,
  isWithinCurrentWeek,
} from '../utils/dateHelpers';

export default function Dashboard() {
  const navigate = useNavigate();
  const { animals, milkLogs, transactions, reminders } = useFarmData();
  const { language, t, formatLocalizedDate, getLocalizedGreeting } = useLanguage();

  const todayISO = getTodayISO();
  const currentMonth = getCurrentMonthISO();

  const stats = useMemo(() => {
    let todayCowMilk = 0;
    let todayGoatMilk = 0;
    for (const log of milkLogs) {
      if (log.date !== todayISO) continue;
      const qty = Number(log.totalLitres || 0);
      if (String(log.species).toLowerCase() === 'goat') {
        todayGoatMilk += qty;
      } else {
        todayCowMilk += qty;
      }
    }

    let monthIncome = 0;
    let monthExpense = 0;
    for (const txn of transactions) {
      if (!String(txn.date || '').startsWith(currentMonth)) continue;
      const amt = Number(txn.amount || 0);
      if (txn.type === 'expense') monthExpense += amt;
      else monthIncome += amt;
    }

    const cows = animals.filter((a) => String(a.species).toLowerCase() !== 'goat');
    const cowsMilking = cows.filter((a) => a.status === 'Active').length;
    const cowsDry = cows.filter((a) => a.status === 'Dry').length;

    const goats = animals.filter((a) => String(a.species).toLowerCase() === 'goat');
    const activeGoats = goats.filter((a) => a.status === 'Active' || a.status === 'Dry');
    const goatsFemale = activeGoats.filter((a) => a.gender === 'Female').length;
    const goatsMale = activeGoats.filter((a) => a.gender === 'Male').length;

    const weekReminders = reminders
      .filter((r) => !r.isDone && isWithinCurrentWeek(r.dueDate))
      .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));

    return {
      todayCowMilk: Number(todayCowMilk.toFixed(1)),
      todayGoatMilk: Number(todayGoatMilk.toFixed(1)),
      todayTotalMilk: Number((todayCowMilk + todayGoatMilk).toFixed(1)),
      monthIncome,
      monthExpense,
      monthProfit: monthIncome - monthExpense,
      cowsTotal: cows.length,
      cowsMilking,
      cowsDry,
      goatsTotal: goats.length,
      goatsFemale,
      goatsMale,
      weekReminders,
    };
  }, [animals, milkLogs, transactions, reminders, todayISO, currentMonth]);

  const modules = useMemo(
    () => [
      {
        to: '/dairy',
        title: t('dairyManagement'),
        subtitle: t('dairySubtitle'),
        icon: CowIcon,
        gradient: 'from-emerald-600 to-teal-800',
        badge: `${stats.cowsTotal} ${t('cowsAndCattle')} · ${stats.cowsMilking} ${t('milking')}`,
      },
      {
        to: '/goats',
        title: t('goatManagement'),
        subtitle: t('goatSubtitle'),
        icon: GoatIcon,
        gradient: 'from-amber-600 to-orange-700',
        badge: `${stats.goatsTotal} ${t('goatFarm')} · ${stats.goatsFemale} ${t('female')} / ${stats.goatsMale} ${t('male')}`,
      },
      {
        to: '/feed',
        title: t('feedManagement'),
        subtitle: t('feedSubtitle'),
        icon: FeedIcon,
        gradient: 'from-lime-600 to-emerald-700',
        badge: t('feedSubtitle'),
      },
      {
        to: '/finance',
        title: t('financeAccounts'),
        subtitle: t('financeSubtitle'),
        icon: FinanceIcon,
        gradient: 'from-teal-600 to-emerald-900',
        badge: `${t('profitThisMonth')}: ${formatCurrency(stats.monthProfit)}`,
      },
      {
        to: '/reminders',
        title: t('remindersAlerts'),
        subtitle: t('remindersSubtitle'),
        icon: RemindersIcon,
        gradient: 'from-rose-500 to-red-600',
        badge:
          stats.weekReminders.length > 0
            ? `${stats.weekReminders.length} ${t('dueThisWeek')}`
            : t('allGood'),
      },
      {
        to: '/reports',
        title: t('reportsAnalytics'),
        subtitle: t('reportsSubtitle'),
        icon: ReportsIcon,
        gradient: 'from-indigo-600 to-blue-700',
        badge: t('reportsSubtitle'),
      },
      {
        to: '/settings',
        title: t('settingsProfile'),
        subtitle: t('settingsSubtitle'),
        icon: Settings,
        gradient: 'from-purple-600 to-indigo-700',
        badge: t('settingsSubtitle'),
      },
      {
        to: '/backup',
        title: t('backupRestore'),
        subtitle: t('backupSubtitle'),
        icon: BackupIcon,
        gradient: 'from-cyan-600 to-blue-600',
        badge: t('backupSubtitle'),
      },
    ],
    [stats, t, language]
  );

  return (
    <div className="space-y-3.5 pb-8">
      {/* Seamless Curved Hero Banner */}
      <section
        className="-mx-3 -mt-3 rounded-b-3xl px-4 pt-2 pb-5 text-white shadow-sm md:mx-0 md:mt-1 md:rounded-3xl md:px-6 md:py-6"
        style={{
          background: 'linear-gradient(155deg, var(--primary) 0%, var(--primary-light) 100%)',
        }}
      >
        <p className="text-xs font-medium text-white/85">{getLocalizedGreeting()}</p>
        <h2 className="mt-0.5 text-lg font-bold tracking-tight">{formatLocalizedDate()}</h2>

        <div className="mt-4 grid grid-cols-2 items-center">
          <div className="pr-3">
            <div className="text-[11px] font-medium text-white/80">{t('todaysMilk')}</div>
            <div className="mt-1 text-2xl font-bold">{stats.todayTotalMilk} L</div>
            <div className="mt-1 text-[11px] text-white/85">
              {t('cow')} {stats.todayCowMilk} · {t('goat')} {stats.todayGoatMilk}
            </div>
          </div>

          <div className="border-l border-white/25 pl-4">
            <div className="text-[11px] font-medium text-white/80">{t('profitThisMonth')}</div>
            <div className="mt-1 text-2xl font-bold">{formatCurrency(stats.monthProfit)}</div>
            <div className="mt-1 text-[11px] text-white/85">
              {t('in')} {formatCurrency(stats.monthIncome)} · {t('out')} {formatCurrency(stats.monthExpense)}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Count Cards (2-Column Grid) */}
      <section className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={() => navigate('/dairy')}
          className="group flex items-center gap-3.5 rounded-2xl border border-[var(--border-color)] bg-white p-3.5 text-left shadow-2xs transition-all hover:border-[var(--primary)]/40 hover:shadow-xs active:scale-[0.98]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 text-white shadow-sm ring-1 ring-emerald-500/20 group-hover:scale-105 transition-transform">
            <CowIcon className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[var(--text-muted)]">{t('cowsAndCattle')}</div>
            <div className="text-xl font-black leading-tight text-[var(--text-primary)]">
              {stats.cowsTotal}
            </div>
            <div className="truncate text-[11px] font-medium text-[var(--text-muted)]">
              {stats.cowsMilking} {t('milking')} · {stats.cowsDry} {t('dry')}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate('/goats')}
          className="group flex items-center gap-3.5 rounded-2xl border border-[var(--border-color)] bg-white p-3.5 text-left shadow-2xs transition-all hover:border-[var(--primary)]/40 hover:shadow-xs active:scale-[0.98]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-600 to-orange-700 text-white shadow-sm ring-1 ring-amber-500/20 group-hover:scale-105 transition-transform">
            <GoatIcon className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[var(--text-muted)]">{t('goatFarm')}</div>
            <div className="text-xl font-black leading-tight text-[var(--text-primary)]">
              {stats.goatsTotal}
            </div>
            <div className="truncate text-[11px] font-medium text-[var(--text-muted)]">
              {stats.goatsFemale} {t('female')} · {stats.goatsMale} {t('male')}
            </div>
          </div>
        </button>
      </section>

      {/* Alerts Card */}
      <section
        onClick={() => navigate('/reminders')}
        className="cursor-pointer rounded-2xl border border-[var(--border-color)] bg-white p-4 shadow-2xs"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">{t('alerts')}</h3>
          {stats.weekReminders.length > 0 && (
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-bold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {stats.weekReminders.length} {t('dueThisWeek')}
            </span>
          )}
        </div>

        {stats.weekReminders.length === 0 ? (
          <div className="mt-3 flex items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
            >
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">{t('allGood')}</div>
              <div className="text-xs text-[var(--text-muted)]">{t('nothingDue')}</div>
            </div>
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {stats.weekReminders.slice(0, 3).map((rem) => (
              <li
                key={rem.id}
                className="flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2 font-medium text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span className="truncate">{rem.title}</span>
                </span>
                <span className="ml-2 shrink-0 font-semibold text-amber-700">
                  {formatDisplayDate(rem.dueDate)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Milk — Last 7 Days Chart Card */}
      <Milk7DaysChart milkLogs={milkLogs} />

      {/* Modules Grid (2-Column on Mobile, 3-4 Columns on Desktop) */}
      <section className="pt-2">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">{t('dashboard')}</h3>
            <p className="text-xs text-[var(--text-muted)]">{t('farmOverview')}</p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            {modules.length} {t('reportsAnalytics')}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {modules.map(({ to, title, subtitle, icon: Icon, gradient, badge }) => (
            <button
              key={to}
              type="button"
              onClick={() => navigate(to)}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-white p-3.5 text-left shadow-2xs transition-all hover:border-[var(--primary)]/40 hover:shadow-xs active:scale-[0.98]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-xs ring-1 ring-black/5 group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-50 text-slate-400 group-hover:bg-[var(--primary)] group-hover:text-white transition-colors">
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>

                <div className="mt-3.5 text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--primary)] transition-colors leading-snug">
                  {title}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-muted)] leading-tight">
                  {subtitle}
                </div>
              </div>

              {badge && (
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center text-[10.5px] font-semibold text-slate-500 truncate">
                  <span className="truncate">{badge}</span>
                </div>
              )}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
