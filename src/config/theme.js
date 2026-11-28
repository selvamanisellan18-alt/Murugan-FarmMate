// Dynamic color palette tokens — switch theme in one place or via Theme Switcher in UI.
export const THEME_PRESETS = {
  emerald: {
    id: 'emerald',
    name: 'FarmMate Green',
    primary: '#1B7A3D',        // Clean Farm Green (Header, Primary CTA)
    primaryLight: '#156331',   // Deeper green gradient end
    primarySoft: '#e8f3ea',    // Soft mint box / active pill bg
    primaryText: '#1B7A3D',
    accent: '#d97706',         // Warm Amber / Gold (Goats, highlights)
    accentSoft: '#fef3c7',
    bgApp: '#f5f7f3',          // Soft natural off-white
    bgCard: '#ffffff',         // Clean elevated card
    border: '#e1e7de',
    textPrimary: '#111827',
    textSecondary: '#4b5563',
    textMuted: '#6b7280',
    cowColor: '#1B7A3D',
    goatColor: '#d97706',
    incomeColor: '#16a34a',
    expenseColor: '#dc2626',
  },
  teal: {
    id: 'teal',
    name: 'Teal Dairy',
    primary: '#0f766e',
    primaryLight: '#115e59',
    primarySoft: '#ccfbf1',
    primaryText: '#0f766e',
    accent: '#ea580c',
    accentSoft: '#ffedd5',
    bgApp: '#f3f8f7',
    bgCard: '#ffffff',
    border: '#dce8e6',
    textPrimary: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#64748b',
    cowColor: '#0f766e',
    goatColor: '#ea580c',
    incomeColor: '#059669',
    expenseColor: '#e11d48',
  },
  indigo: {
    id: 'indigo',
    name: 'Royal Indigo',
    primary: '#312e81',
    primaryLight: '#4338ca',
    primarySoft: '#e0e7ff',
    primaryText: '#312e81',
    accent: '#059669',
    accentSoft: '#d1fae5',
    bgApp: '#f5f6fa',
    bgCard: '#ffffff',
    border: '#e2e5f0',
    textPrimary: '#111827',
    textSecondary: '#4b5563',
    textMuted: '#6b7280',
    cowColor: '#4338ca',
    goatColor: '#d97706',
    incomeColor: '#059669',
    expenseColor: '#dc2626',
  },
  terracotta: {
    id: 'terracotta',
    name: 'Warm Terracotta',
    primary: '#7c2d12',
    primaryLight: '#9a3412',
    primarySoft: '#ffedd5',
    primaryText: '#7c2d12',
    accent: '#15803d',
    accentSoft: '#dcfce7',
    bgApp: '#faf7f4',
    bgCard: '#ffffff',
    border: '#ebe2da',
    textPrimary: '#1c1917',
    textSecondary: '#57534e',
    textMuted: '#78716c',
    cowColor: '#9a3412',
    goatColor: '#15803d',
    incomeColor: '#16a34a',
    expenseColor: '#dc2626',
  },
};

export const DEFAULT_THEME_ID = 'emerald';

export function applyTheme(themeId = DEFAULT_THEME_ID) {
  const theme = THEME_PRESETS[themeId] || THEME_PRESETS[DEFAULT_THEME_ID];
  const root = document.documentElement;
  root.style.setProperty('--primary', theme.primary);
  root.style.setProperty('--primary-light', theme.primaryLight);
  root.style.setProperty('--primary-soft', theme.primarySoft);
  root.style.setProperty('--primary-text', theme.primaryText);
  root.style.setProperty('--accent', theme.accent);
  root.style.setProperty('--accent-soft', theme.accentSoft);
  root.style.setProperty('--bg-app', theme.bgApp);
  root.style.setProperty('--bg-card', theme.bgCard);
  root.style.setProperty('--border-color', theme.border);
  root.style.setProperty('--text-primary', theme.textPrimary);
  root.style.setProperty('--text-secondary', theme.textSecondary);
  root.style.setProperty('--text-muted', theme.textMuted);
  root.style.setProperty('--cow-color', theme.cowColor);
  root.style.setProperty('--goat-color', theme.goatColor);
  root.style.setProperty('--income-color', theme.incomeColor);
  root.style.setProperty('--expense-color', theme.expenseColor);
  try {
    localStorage.setItem('farmmate_theme', theme.id);
  } catch {
    // ignore storage errors
  }
  return theme;
}

export function getSavedThemeId() {
  try {
    return localStorage.getItem('farmmate_theme') || DEFAULT_THEME_ID;
  } catch {
    return DEFAULT_THEME_ID;
  }
}
