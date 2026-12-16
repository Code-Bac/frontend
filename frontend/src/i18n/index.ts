import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import commonEn from './locales/en/common.json';
import authEn from './locales/en/auth.json';
import landingEn from './locales/en/landing.json';
import studentEn from './locales/en/student.json';
import adminEn from './locales/en/admin.json';
import reviewerEn from './locales/en/reviewer.json';
import parentEn from './locales/en/parent.json';
import errorsEn from './locales/en/errors.json';

import commonAr from './locales/ar/common.json';
import authAr from './locales/ar/auth.json';
import landingAr from './locales/ar/landing.json';
import studentAr from './locales/ar/student.json';
import adminAr from './locales/ar/admin.json';
import reviewerAr from './locales/ar/reviewer.json';
import parentAr from './locales/ar/parent.json';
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
      reviewer: reviewerEn,
      parent: parentEn,
      errors: errorsEn,
    },
    ar: {
      common: commonAr,
      auth: authAr,
      landing: landingAr,
      student: studentAr,
      admin: adminAr,
      reviewer: reviewerAr,
      parent: parentAr,
      errors: errorsAr,
    },
  },
  lng: initialLang,
  fallbackLng: 'en',
  returnEmptyString: true,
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

if (import.meta.hot) {
  const hotSpecs: ReadonlyArray<{ lng: SupportedLang; ns: string }> = [
    { lng: 'en', ns: 'common' },
    { lng: 'en', ns: 'auth' },
    { lng: 'en', ns: 'landing' },
    { lng: 'en', ns: 'student' },
    { lng: 'en', ns: 'admin' },
    { lng: 'en', ns: 'reviewer' },
    { lng: 'en', ns: 'parent' },
    { lng: 'en', ns: 'errors' },
    { lng: 'ar', ns: 'common' },
    { lng: 'ar', ns: 'auth' },
    { lng: 'ar', ns: 'landing' },
    { lng: 'ar', ns: 'student' },
    { lng: 'ar', ns: 'admin' },
    { lng: 'ar', ns: 'reviewer' },
    { lng: 'ar', ns: 'parent' },
    { lng: 'ar', ns: 'errors' },
  ];

  import.meta.hot.accept(
    [
      './locales/en/common.json',
      './locales/en/auth.json',
      './locales/en/landing.json',
      './locales/en/student.json',
      './locales/en/admin.json',
      './locales/en/reviewer.json',
      './locales/en/parent.json',
      './locales/en/errors.json',
      './locales/ar/common.json',
      './locales/ar/auth.json',
      './locales/ar/landing.json',
      './locales/ar/student.json',
      './locales/ar/admin.json',
      './locales/ar/reviewer.json',
      './locales/ar/parent.json',
      './locales/ar/errors.json',
    ],
    (modules) => {
      let updated = false;
      modules.forEach((mod, idx) => {
        const spec = hotSpecs[idx];
        const nextBundle = (mod as { default?: Record<string, unknown> } | undefined)?.default;
        if (spec && nextBundle) {
          i18n.addResourceBundle(spec.lng, spec.ns, nextBundle, true, true);
          updated = true;
        }
      });
      if (updated) {
        i18n.emit('languageChanged', i18n.language);
      }
    },
  );
}

export default i18n;
