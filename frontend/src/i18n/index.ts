import i18n, { type BackendModule } from 'i18next';
import { initReactI18next } from 'react-i18next';

import commonEn from './locales/en/common.json';
import errorsEn from './locales/en/errors.json';
import commonAr from './locales/ar/common.json';
import errorsAr from './locales/ar/errors.json';

export type SupportedLang = 'en' | 'ar';
export type LazyNamespace = 'auth' | 'landing' | 'student' | 'admin' | 'reviewer' | 'parent';
export type AppNamespace = 'common' | 'errors' | LazyNamespace;

export const LANG_STORAGE_KEY = 'codebac.lang';

const LAZY_NAMESPACES: readonly LazyNamespace[] = [
  'auth',
  'landing',
  'student',
  'admin',
  'reviewer',
  'parent',
];

const LOCALE_LOADERS: Record<
  SupportedLang,
  Record<LazyNamespace, () => Promise<{ default: Record<string, unknown> }>>
> = {
  en: {
    auth: () => import('./locales/en/auth.json'),
    landing: () => import('./locales/en/landing.json'),
    student: () => import('./locales/en/student.json'),
    admin: () => import('./locales/en/admin.json'),
    reviewer: () => import('./locales/en/reviewer.json'),
    parent: () => import('./locales/en/parent.json'),
  },
  ar: {
    auth: () => import('./locales/ar/auth.json'),
    landing: () => import('./locales/ar/landing.json'),
    student: () => import('./locales/ar/student.json'),
    admin: () => import('./locales/ar/admin.json'),
    reviewer: () => import('./locales/ar/reviewer.json'),
    parent: () => import('./locales/ar/parent.json'),
  },
};

function isLazyNamespace(ns: string): ns is LazyNamespace {
  return (LAZY_NAMESPACES as readonly string[]).includes(ns);
}

const dynamicLocaleBackend: BackendModule = {
  type: 'backend',
  init() {},
  read(language, namespace, callback) {
    const lang: SupportedLang = language.startsWith('ar') ? 'ar' : 'en';
    if (!isLazyNamespace(namespace)) {
      callback(null, {});
      return;
    }
    LOCALE_LOADERS[lang][namespace]()
      .then((mod) => callback(null, mod.default))
      .catch((err: unknown) => callback(err instanceof Error ? err : new Error(String(err)), null));
  },
};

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

void i18n
  .use(dynamicLocaleBackend)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        common: commonEn,
        errors: errorsEn,
      },
      ar: {
        common: commonAr,
        errors: errorsAr,
      },
    },
    partialBundledLanguages: true,
    lng: initialLang,
    fallbackLng: 'en',
    returnEmptyString: true,
    defaultNS: 'common',
    ns: ['common', 'errors'],
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
      bindI18nStore: 'added',
    },
  });

applyLanguageToDocument(initialLang);

i18n.on('languageChanged', (lng) => {
  const next: SupportedLang = lng === 'ar' ? 'ar' : 'en';
  applyLanguageToDocument(next);
});

export async function preloadNamespace(ns: LazyNamespace, lng?: SupportedLang): Promise<void> {
  const targetLang: SupportedLang = lng ?? (i18n.language?.startsWith('ar') ? 'ar' : 'en');
  if (i18n.hasResourceBundle(targetLang, ns)) {
    return;
  }
  const mod = await LOCALE_LOADERS[targetLang][ns]();
  i18n.addResourceBundle(targetLang, ns, mod.default, true, true);
}

export async function preloadAllNamespaces(): Promise<void> {
  await Promise.all(
    (['en', 'ar'] as const).flatMap((lng) => LAZY_NAMESPACES.map((ns) => preloadNamespace(ns, lng))),
  );
}

if (import.meta.hot) {
  const hotSpecs: ReadonlyArray<{ lng: SupportedLang; ns: AppNamespace }> = [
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
