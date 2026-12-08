import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import commonEn from './locales/en/common.json';
import authEn from './locales/en/auth.json';
import landingEn from './locales/en/landing.json';
import studentEn from './locales/en/student.json';
import adminEn from './locales/en/admin.json';
import errorsEn from './locales/en/errors.json';

import commonAr from './locales/ar/common.json';
import authAr from './locales/ar/auth.json';
import landingAr from './locales/ar/landing.json';
import studentAr from './locales/ar/student.json';
import adminAr from './locales/ar/admin.json';
import errorsAr from './locales/ar/errors.json';

export type SupportedLang = 'en' | 'ar';
export const LANG_STORAGE_KEY = 'codebac.lang';

export function readStoredLang(): SupportedLang {
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'ar' || stored === 'en') {
      return stored;
    }
  } catch {
    // Ignore storage read failures.
  }
  return 'en';
}

export function applyLanguageToDocument(lang: SupportedLang): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  }
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage write failures.
  }
}

const initialLang = readStoredLang();

void i18n.use(initReactI18next).init({
  resources: {
    en: {
      common: commonEn,
      auth: authEn,
      landing: landingEn,
      student: studentEn,
      admin: adminEn,
      errors: errorsEn,
    },
    ar: {
      common: commonAr,
      auth: authAr,
      landing: landingAr,
      student: studentAr,
      admin: adminAr,
      errors: errorsAr,
    },
  },
  lng: initialLang,
  fallbackLng: 'en',
  defaultNS: 'common',
  interpolation: {
    escapeValue: false,
  },
});

applyLanguageToDocument(initialLang);

i18n.on('languageChanged', (lng) => {
  const next: SupportedLang = lng === 'ar' ? 'ar' : 'en';
  applyLanguageToDocument(next);
});

export default i18n;
