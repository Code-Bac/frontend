import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  applyThemeToDocument,
  readStoredTheme,
  resolveTheme,
  THEME_STORAGE_KEY,
  writeStoredTheme,
  type ResolvedTheme,
  type ThemePreference,
} from '../../lib/theme/theme';

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (pref: ThemePreference) => void;
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>(() => readStoredTheme());
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    resolveTheme(readStoredTheme()),
  );

  const setTheme = useCallback((next: ThemePreference) => {
    setPreference(next);
    writeStoredTheme(next);
    setResolvedTheme(applyThemeToDocument(next));
  }, []);

  const cycleTheme = useCallback(() => {
    const resolvedNow = resolveTheme(preference);
    const next: ThemePreference =
      preference === 'system'
        ? resolvedNow === 'dark'
          ? 'light'
          : 'dark'
        : preference === 'light'
          ? 'dark'
          : 'system';
    setTheme(next);
  }, [preference, setTheme]);

  useEffect(() => {
    applyThemeToDocument(preference);
  }, [preference]);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      if (preference === 'system') {
        setResolvedTheme(applyThemeToDocument('system'));
      }
    };
    mq.addEventListener('change', onSystemChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) {
        const synced = readStoredTheme();
        setPreference(synced);
        setResolvedTheme(applyThemeToDocument(synced));
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      mq.removeEventListener('change', onSystemChange);
      window.removeEventListener('storage', onStorage);
    };
  }, [preference]);

  const value = useMemo(
    () => ({ preference, resolvedTheme, setTheme, cycleTheme }),
    [preference, resolvedTheme, setTheme, cycleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
