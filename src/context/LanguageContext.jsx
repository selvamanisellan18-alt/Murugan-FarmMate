import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext(null);

const DAYS_TA = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];
const MONTHS_TA = [
  'ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்',
  'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'
];

export const translations = {
  en: {
    // Header & Language selector
    appTitle: 'Murugan FarmMate',
    reminders: 'Reminders',
    language: 'Language',
    selectLanguage: 'Choose Language',
    english: 'English',
    tamil: 'தமிழ் (Tamil)',

    // Greeting & Hero
    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    goodNight: 'Good night',
    todaysMilk: "Today's milk",
    profitThisMonth: 'Profit this month',
    cow: 'Cow',
    goat: 'Goat',
    in: 'In',
    out: 'Out',

    // Quick Stats Cards
    cowsAndCattle: 'Cows & Cattle',
    goatFarm: 'Goat Farm',
    milking: 'milking',
    dry: 'dry',
    female: 'female',
    male: 'male',
    allCattle: 'All cattle',
    allGoats: 'All goats',

    // Alerts
    alerts: 'Alerts',
    allGood: 'All good',
    nothingDue: 'Nothing due this week',
    dueThisWeek: 'Due this week',
    viewReminders: 'View reminders',

    // Milk Chart
    milkProduction7Days: 'Milk production (last 7 days)',
    totalLitres: 'Total litres',
    last7Days: 'Last 7 days',

    // Modules
    dashboard: 'Dashboard',
    dairyManagement: 'Dairy Management',
    dairySubtitle: 'Cows & milk production',
    goatManagement: 'Goat Management',
    goatSubtitle: 'Breeding & batch sales',
    feedManagement: 'Feed Management',
    feedSubtitle: 'Fodder stock & rations',
    financeAccounts: 'Finance & Accounts',
    financeSubtitle: 'Income, expense & ledger',
    remindersAlerts: 'Reminders & Alerts',
    remindersSubtitle: 'Vaccination & breeding',
    reportsAnalytics: 'Reports & Analytics',
    reportsSubtitle: 'Profit & production analysis',
    settingsProfile: 'Settings & Profile',
    settingsSubtitle: 'User details & password',
    backupRestore: 'Backup & Restore',
    backupSubtitle: 'Cloud sync & data protection',

    // SideDrawer & Actions
    farmOverview: 'Farm overview & alerts',
    cattleAndMilkRecords: 'Cattle & milk records',
    breedingAndBatchSales: 'Breeding & batch sales',
    fodderAndRations: 'Fodder & rations',
    incomeAndExpenses: 'Income & expenses',
    vaccinationAndBreeding: 'Vaccination & breeding',
    profitAndYield: 'Profit & production yield',
    accountAndPassword: 'Account & password',
    cloudSyncProtection: 'Cloud sync & protection',
    logout: 'Log out',
    theme: 'Theme',
  },
  ta: {
    // Header & Language selector
    appTitle: 'முருகன் ஃபார்ம்மேட்',
    reminders: 'நினைவூட்டல்கள்',
    language: 'மொழி',
    selectLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    english: 'English (ஆங்கிலம்)',
    tamil: 'தமிழ் (Tamil)',

    // Greeting & Hero
    goodMorning: 'காலை வணக்கம்',
    goodAfternoon: 'மதிய வணக்கம்',
    goodEvening: 'மாலை வணக்கம்',
    goodNight: 'இரவு வணக்கம்',
    todaysMilk: 'இன்றைய பால்',
    profitThisMonth: 'இந்த மாத லாபம்',
    cow: 'மாடு',
    goat: 'ஆடு',
    in: 'வரவு',
    out: 'செலவு',

    // Quick Stats Cards
    cowsAndCattle: 'மாடுகள் & கால்நடை',
    goatFarm: 'வெள்ளாடு பண்ணை',
    milking: 'கறவை',
    dry: 'வறண்டவை',
    female: 'பெண்',
    male: 'ஆண்',
    allCattle: 'அனைத்து மாடுகள்',
    allGoats: 'அனைத்து ஆடுகள்',

    // Alerts
    alerts: 'எச்சரிக்கைகள் & நினைவூட்டல்',
    allGood: 'எல்லாம் நலமே',
    nothingDue: 'இந்த வாரம் பணிகள் ஏதுமில்லை',
    dueThisWeek: 'இந்த வாரம் நிலுவை',
    viewReminders: 'நினைவூட்டல்களைப் பார்க்கவும்',

    // Milk Chart
    milkProduction7Days: 'பால் உற்பத்தி (கடந்த 7 நாட்கள்)',
    totalLitres: 'மொத்த லிட்டர்',
    last7Days: 'கடந்த 7 நாட்கள்',

    // Modules
    dashboard: 'முகப்பு',
    dairyManagement: 'பால் பண்ணை மேலாண்மை',
    dairySubtitle: 'கால்நடைகள் & பால் உற்பத்தி',
    goatManagement: 'ஆட்டுப் பண்ணை மேலாண்மை',
    goatSubtitle: 'இனப்பெருக்கம் & விற்பனை',
    feedManagement: 'தீவன மேலாண்மை',
    feedSubtitle: 'தீவன இருப்பு & தீவனக் கணக்கு',
    financeAccounts: 'வரவு-செலவு & கணக்குகள்',
    financeSubtitle: 'வருமானம், செலவு & லெட்ஜர்',
    remindersAlerts: 'நினைவூட்டல்கள் & எச்சரிக்கைகள்',
    remindersSubtitle: 'தடுப்பூசி & இனப்பெருக்க சுழற்சி',
    reportsAnalytics: 'அறிக்கைகள் & பகுப்பாய்வு',
    reportsSubtitle: 'லாபம் & உற்பத்தி பகுப்பாய்வு',
    settingsProfile: 'அமைப்புகள் & சுயவிவரம்',
    settingsSubtitle: 'பயனர் தகவல் & கடவுச்சொல்',
    backupRestore: 'காப்புநகல் & மீட்பு',
    backupSubtitle: 'கிளவுட் ஒத்திசைவு & தரவு பாதுகாப்பு',

    // SideDrawer & Actions
    farmOverview: 'பண்ணை கண்ணோட்டம் & எச்சரிக்கைகள்',
    cattleAndMilkRecords: 'கால்நடை & பால் பதிவுகள்',
    breedingAndBatchSales: 'இனப்பெருக்கம் & ஆடு விற்பனை',
    fodderAndRations: 'தீவனம் & தீவனப் பங்கீடு',
    incomeAndExpenses: 'வருமானம் & செலவுகள்',
    vaccinationAndBreeding: 'தடுப்பூசி & இனப்பெருக்கம்',
    profitAndYield: 'லாபம் & மகசூல் பகுப்பாய்வு',
    accountAndPassword: 'கணக்கு & கடவுச்சொல்',
    cloudSyncProtection: 'கிளவுட் சேமிப்பு & பாதுகாப்பு',
    logout: 'வெளியேறு (Logout)',
    theme: 'வண்ண தீம்',
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      return localStorage.getItem('farmmate_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = (lang) => {
    const valid = lang === 'ta' ? 'ta' : 'en';
    setLanguageState(valid);
    try {
      localStorage.setItem('farmmate_lang', valid);
    } catch (e) {
      console.warn('Could not save language to localStorage', e);
    }
  };

  const t = (key, fallback = '') => {
    const dict = translations[language] || translations.en;
    if (dict && dict[key] !== undefined) {
      return dict[key];
    }
    return translations.en[key] || fallback || key;
  };

  const formatLocalizedDate = (date = new Date()) => {
    const d = date instanceof Date ? date : new Date(date);
    if (language === 'ta') {
      const dayName = DAYS_TA[d.getDay()];
      const monthName = MONTHS_TA[d.getMonth()];
      return `${dayName}, ${d.getDate()} ${monthName}`;
    }
    const daysEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const monthsEn = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return `${daysEn[d.getDay()]}, ${d.getDate()} ${monthsEn[d.getMonth()]}`;
  };

  const getLocalizedGreeting = (date = new Date()) => {
    const hour = date.getHours();
    if (hour < 12) return t('goodMorning');
    if (hour < 17) return t('goodAfternoon');
    return t('goodEvening');
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        formatLocalizedDate,
        getLocalizedGreeting,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      language: 'en',
      setLanguage: () => {},
      t: (k, fb) => fb || k,
      formatLocalizedDate: () => '',
      getLocalizedGreeting: () => 'Good day',
    };
  }
  return context;
}
