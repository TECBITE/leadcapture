import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '@/lib/storage';
import { LOCALES, Locale, TranslationKey, translations } from './translations';

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
  dir: 'ltr' | 'rtl';
  formatDate: (date: string | Date, options?: Intl.DateTimeFormatOptions) => string;
  formatTime: (date: string | Date) => string;
  formatNumber: (n: number) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(() =>
    loadFromStorage<Locale>(STORAGE_KEYS.locale, 'en')
  );

  const localeInfo = LOCALES.find(l => l.code === locale) ?? LOCALES[0];

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    saveToStorage(STORAGE_KEYS.locale, next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = localeInfo.dir;
  }, [locale, localeInfo.dir]);

  const t = useCallback((key: TranslationKey) => {
    return translations[locale][key] ?? translations.en[key] ?? key;
  }, [locale]);

  const formatDate = useCallback((date: string | Date, options?: Intl.DateTimeFormatOptions) => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString(locale, options ?? { year: 'numeric', month: 'short', day: 'numeric' });
  }, [locale]);

  const formatTime = useCallback((date: string | Date) => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  }, [locale]);

  const formatNumber = useCallback((n: number) => {
    return n.toLocaleString(locale);
  }, [locale]);

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, dir: localeInfo.dir, formatDate, formatTime, formatNumber }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
};

export { LOCALES, type Locale, type TranslationKey };
