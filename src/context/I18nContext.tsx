import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, Locale } from '../i18n/translations';

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
  dir: 'ltr' | 'rtl';
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const I18nProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(
    () => (localStorage.getItem('locale') as Locale) || 'en'
  );

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    localStorage.setItem('locale', l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ur' ? 'rtl' : 'ltr';
  };

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ur' ? 'rtl' : 'ltr';
  }, [locale]);

  const t = (key: string): string => {
    const keys = key.split('.');
    let val: unknown = translations[locale];
    for (const k of keys) {
      val = (val as Record<string, unknown>)?.[k];
    }
    if (typeof val === 'string') return val;
    // fallback to English
    let fallback: unknown = translations.en;
    for (const k of keys) {
      fallback = (fallback as Record<string, unknown>)?.[k];
    }
    return typeof fallback === 'string' ? fallback : key;
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, dir: locale === 'ur' ? 'rtl' : 'ltr' }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
};
