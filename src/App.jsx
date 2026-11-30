import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Share2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FarmDataProvider } from './context/FarmDataContext';
import { ToastProvider } from './context/ToastContext';
import { LanguageProvider } from './context/LanguageContext';
import { applyTheme, getSavedThemeId } from './config/theme';
import AppHeader from './components/layout/AppHeader';
import SideDrawer from './components/layout/SideDrawer';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DairyLayout from './pages/dairy/DairyLayout';
import AnimalForm from './pages/dairy/AnimalForm';
import MilkForm from './pages/dairy/MilkForm';
import BreedingForm from './pages/dairy/BreedingForm';
import HealthForm from './pages/dairy/HealthForm';
import GoatLayout from './pages/goats/GoatLayout';
import FeedManagement from './pages/feed/FeedManagement';
import FinancePage from './pages/finance/FinancePage';
import TransactionForm from './pages/finance/TransactionForm';
import RemindersPage from './pages/reminders/RemindersPage';
import ReminderForm from './pages/reminders/ReminderForm';
import ReportsPage from './pages/reports/ReportsPage';
import BackupRestore from './pages/backup/BackupRestore';
import SettingsPage from './pages/settings/SettingsPage';

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-app)] text-sm font-medium text-[var(--text-muted)]">
        Connecting to Murugan FarmMate...
      </div>
    );
  }
  if (user) return <Navigate to="/" replace />;
  return children;
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-app)] text-sm font-medium text-[var(--text-muted)]">
        Connecting to Murugan FarmMate...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [themeId, setThemeId] = useState(getSavedThemeId);
  const [financeExportFn, setFinanceExportFn] = useState(null);

  useEffect(() => {
    applyTheme(themeId);
  }, [themeId]);

  const routeMeta = (() => {
    const p = location.pathname;
    const sp = new URLSearchParams(location.search);
    if (p.startsWith('/dairy/animal/')) return { title: p.endsWith('/new') ? 'Add animal' : 'Edit animal', back: true, home: false };
    if (p.startsWith('/goats/animal/')) return { title: p.endsWith('/new') ? 'Add animal' : 'Edit animal', back: true, home: false };
    if (p.startsWith('/dairy/milk/')) {
      return {
        title: sp.get('mode') === 'individual' ? 'Daily milk — individual cow' : 'Daily milk — all cows',
        back: true,
        home: false,
      };
    }
    if (p.startsWith('/goats/milk/')) {
      return {
        title: sp.get('mode') === 'individual' ? 'Daily milk — individual goat' : 'Daily milk — all goats',
        back: true,
        home: false,
      };
    }
    if (p.startsWith('/dairy/breeding/') || p.startsWith('/goats/breeding/')) {
      return { title: p.endsWith('/new') ? 'Add breeding record' : 'Edit breeding record', back: true, home: false };
    }
    if (p.startsWith('/dairy/health/') || p.startsWith('/goats/health/')) {
      return { title: p.endsWith('/new') ? 'Add health record' : 'Edit health record', back: true, home: false };
    }
    if (p.startsWith('/finance/entry/')) {
      if (!p.endsWith('/new')) return { title: 'Edit entry', back: true, home: false };
      return { title: sp.get('type') === 'expense' ? 'Add expense' : 'Add income', back: true, home: false };
    }
    if (p.startsWith('/reminders/')) return { title: p.endsWith('/new') ? 'Add reminder' : 'Edit reminder', back: true, home: false };
    if (p.startsWith('/dairy')) return { title: 'Dairy management', back: true, home: false, backTo: '/' };
    if (p.startsWith('/goats')) return { title: 'Goat management', back: true, home: false, backTo: '/' };
    if (p.startsWith('/feed')) return { title: 'Feed management', back: true, home: false, backTo: '/' };
    if (p.startsWith('/finance')) return { title: 'Finance', back: true, home: false, backTo: '/' };
    if (p.startsWith('/reminders')) return { title: 'Reminders', back: true, home: false, backTo: '/' };
    if (p.startsWith('/reports')) return { title: 'Reports', back: true, home: false, backTo: '/' };
    if (p.startsWith('/settings')) return { title: 'Settings & Profile', back: true, home: false, backTo: '/' };
    if (p.startsWith('/backup')) return { title: 'Backup & Restore', back: true, home: false, backTo: '/' };
    return { title: 'Murugan FarmMate', back: false, home: true };
  })();

  const financeExportAction =
    location.pathname === '/finance' && financeExportFn ? (
      <button
        type="button"
        onClick={financeExportFn}
        className="flex h-10 w-10 items-center justify-center rounded-full active:bg-white/15"
        title="Export Finance CSV"
        aria-label="Export Finance CSV"
      >
        <Share2 className="h-5 w-5" />
      </button>
    ) : null;

  return (
    <div className="min-h-screen bg-[var(--bg-app)]">
      <AppHeader
        title={routeMeta.title}
        showBack={routeMeta.back}
        isHome={routeMeta.home}
        onBack={routeMeta.backTo ? () => navigate(routeMeta.backTo) : undefined}
        onMenuClick={() => setDrawerOpen(true)}
        rightAction={financeExportAction}
      />

      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentTheme={themeId}
        onThemeChange={setThemeId}
      />

      <main className="mx-auto max-w-md p-3 md:max-w-3xl md:px-5 lg:max-w-5xl">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dairy" element={<DairyLayout />} />
          <Route path="/dairy/animal/:id" element={<AnimalForm defaultSpecies="Cow" />} />
          <Route path="/dairy/milk/:id" element={<MilkForm defaultSpecies="Cow" />} />
          <Route path="/dairy/breeding/:id" element={<BreedingForm defaultSpecies="Cow" />} />
          <Route path="/dairy/health/:id" element={<HealthForm defaultSpecies="Cow" />} />
          <Route path="/goats" element={<GoatLayout />} />
          <Route path="/goats/animal/:id" element={<AnimalForm defaultSpecies="Goat" />} />
          <Route path="/goats/milk/:id" element={<MilkForm defaultSpecies="Goat" />} />
          <Route path="/goats/breeding/:id" element={<BreedingForm defaultSpecies="Goat" />} />
          <Route path="/goats/health/:id" element={<HealthForm defaultSpecies="Goat" />} />
          <Route path="/feed" element={<FeedManagement />} />
          <Route path="/finance" element={<FinancePage registerExport={setFinanceExportFn} />} />
          <Route path="/finance/entry/:id" element={<TransactionForm />} />
          <Route path="/reminders" element={<RemindersPage />} />
          <Route path="/reminders/:id" element={<ReminderForm />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/backup" element={<BackupRestore />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <Routes>
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <Login />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <FarmDataProvider>
                      <AppShell />
                    </FarmDataProvider>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
