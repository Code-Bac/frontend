import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Code2, FileText, History, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../app/providers/AuthProvider';
import { Chip, ErrorState, Modal, Skeleton } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import { studentApi } from '../api/studentApi';
import { studentKeys, useAllowedGradeScope, useStudentGradeKey } from '../hooks/useStudentQueries';

function recentStorageKey(userId?: string | null): string {
  return `codebac.recentSearches.${userId || 'anon'}`;
}

interface SearchEntry {
  id: string;
  group: 'lessons' | 'glossary' | 'exercises';
  title: string;
  meta: string;
  to: string;
}

function readRecentSearches(userId?: string | null): string[] {
  try {
    const raw = window.localStorage.getItem(recentStorageKey(userId));
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string').slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

export function GlobalSearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, i18n } = useTranslation('student');
  const isAr = i18n.language.startsWith('ar');
  const { user } = useAuth();
  const gradeKey = useStudentGradeKey();
  const gradeScope = useAllowedGradeScope();
  const navigate = useNavigate();

  const inputRef = useRef<HTMLInputElement>(null);
  const [queryText, setQueryText] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [recentState, setRecentState] = useState<{ ownerKey: string; items: string[] }>(() => ({
    ownerKey: user?.id ?? 'anon',
    items: readRecentSearches(user?.id),
  }));

  const currentOwnerKey = user?.id ?? 'anon';
  const recent = useMemo(
    () =>
      recentState.ownerKey === currentOwnerKey
        ? recentState.items
        : readRecentSearches(currentOwnerKey),
    [currentOwnerKey, recentState],
  );

  // Debounce non-empty queries cleanly without synchronous setState in effect
  useEffect(() => {
    const trimmedInput = queryText.trim();
    if (!trimmedInput) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(trimmedInput);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [queryText]);

  // Focus search field whenever the modal opens
  useEffect(() => {
    if (!open) return undefined;
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  const trimmed = queryText.trim() ? debouncedQuery.trim() : '';
  const searchQuery = useQuery({
    queryKey: studentKeys.search(trimmed, gradeKey),
    queryFn: () => studentApi.globalSearch(trimmed, 5),
    enabled: open && trimmed.length > 0,
    retry: false,
  });

  const flatEntries = useMemo<SearchEntry[]>(() => {
    const data = searchQuery.data;
    if (!data) return [];
    const filterByGrade = Boolean(gradeScope.gradeTier);
    if (filterByGrade && !gradeScope.isReady) return [];

    const scopedLessons = filterByGrade
      ? data.lessons.filter((l) => gradeScope.lessonIds.has(l.id))
      : data.lessons;
    const scopedGlossary = filterByGrade
      ? data.glossary.filter((g) => !g.lessonId || gradeScope.lessonIds.has(g.lessonId))
      : data.glossary;
    const scopedExercises = filterByGrade
      ? data.exercises.filter((e) => gradeScope.lessonIds.has(e.lessonId))
      : data.exercises;

    return [
      ...scopedLessons.map((l) => ({
        id: l.id,
        group: 'lessons' as const,
        title: l.title,
        meta: `${l.subjectTitle} • ${l.unitTitle}`,
        to: `/app/lessons/${l.id}`,
      })),
      ...scopedGlossary.map((g) => ({
        id: g.id,
        group: 'glossary' as const,
        title: `${g.termEn} — ${g.termAr}`,
        meta: isAr ? g.definitionAr : g.definitionEn,
        to: g.lessonId ? `/app/lessons/${g.lessonId}` : '/app/curriculum',
      })),
      ...scopedExercises.map((e) => ({
        id: e.id,
        group: 'exercises' as const,
        title: e.title,
        meta: `${e.lessonTitle} • ${t(`common.difficulty.${e.difficulty}`)}`,
        to: `/app/exercises/${e.id}`,
      })),
    ];
  }, [gradeScope.gradeTier, gradeScope.isReady, gradeScope.lessonIds, isAr, searchQuery.data, t]);

  const safeActiveIdx = flatEntries.length > 0 ? Math.min(activeIdx, flatEntries.length - 1) : 0;

  const recordSearch = useCallback(
    (term: string) => {
      const clean = term.trim();
      if (!clean) return;
      const next = [clean, ...recent.filter((r) => r !== clean)].slice(0, 5);
      setRecentState({ ownerKey: currentOwnerKey, items: next });
      try {
        window.localStorage.setItem(recentStorageKey(currentOwnerKey), JSON.stringify(next));
      } catch {
        // Ignore storage failures
      }
    },
    [currentOwnerKey, recent],
  );

  const selectEntry = useCallback(
    (entry: SearchEntry) => {
      recordSearch(trimmed || entry.title);
      onClose();
      navigate(entry.to);
    },
    [navigate, onClose, recordSearch, trimmed],
  );

  const clearRecent = () => {
    setRecentState({ ownerKey: currentOwnerKey, items: [] });
    try {
      window.localStorage.removeItem(recentStorageKey(currentOwnerKey));
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (flatEntries.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) => (prev + 1) % flatEntries.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) => (prev - 1 + flatEntries.length) % flatEntries.length);
      } else if (e.key === 'Enter') {
        const chosen = flatEntries[safeActiveIdx];
        if (chosen) {
          e.preventDefault();
          selectEntry(chosen);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flatEntries, open, safeActiveIdx, selectEntry]);

  const groups: Array<{
    key: 'lessons' | 'glossary' | 'exercises';
    icon: typeof BookOpen;
    items: SearchEntry[];
  }> = [
    {
      key: 'lessons',
      icon: BookOpen,
      items: flatEntries.filter((e) => e.group === 'lessons'),
    },
    {
      key: 'glossary',
      icon: FileText,
      items: flatEntries.filter((e) => e.group === 'glossary'),
    },
    {
      key: 'exercises',
      icon: Code2,
      items: flatEntries.filter((e) => e.group === 'exercises'),
    },
  ];

  const hasRawText = queryText.trim().length > 0;
  const isWaitingDebounce = hasRawText && trimmed !== queryText.trim();

  return (
    <Modal open={open} onClose={onClose} title={t('search.title')} size="lg">
      <div className="space-y-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            autoFocus
            value={queryText}
            onChange={(e) => {
              const next = e.target.value;
              setQueryText(next);
              if (!next.trim()) {
                setDebouncedQuery('');
              }
              setActiveIdx(0);
            }}
            placeholder={t('search.placeholder')}
            aria-label={t('search.placeholder')}
            className="w-full rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] py-2.5 ps-10 pe-4 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-teal)] focus:outline-none"
          />
        </div>

        {/* Recent searches when query is empty */}
        {!hasRawText && (
          <div className="space-y-2">
            {recent.length > 0 && (
              <>
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5 font-bold">
                    <History className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('search.recent')}
                  </span>
                  <button
                    type="button"
                    onClick={clearRecent}
                    className="cursor-pointer font-bold text-[var(--brand-teal)] hover:underline"
                  >
                    {t('search.clearRecent')}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recent.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQueryText(term);
                        setDebouncedQuery(term);
                        setActiveIdx(0);
                      }}
                      className="cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text)] hover:border-[var(--brand-teal)]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Loading */}
        {hasRawText && (isWaitingDebounce || searchQuery.isLoading) && (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        )}

        {/* Error */}
        {hasRawText && !isWaitingDebounce && !searchQuery.isLoading && searchQuery.isError && (
          <ErrorState onRetry={() => void searchQuery.refetch()} />
        )}

        {/* No results */}
        {hasRawText &&
          !isWaitingDebounce &&
          !searchQuery.isLoading &&
          !searchQuery.isError &&
          flatEntries.length === 0 && (
            <p className="py-6 text-center text-sm text-[var(--text-secondary)]">
              {t('search.noResults')}
            </p>
          )}

        {/* Grouped results */}
        {hasRawText &&
          !isWaitingDebounce &&
          !searchQuery.isLoading &&
          !searchQuery.isError &&
          flatEntries.length > 0 && (
            <div className="space-y-4 max-h-80 overflow-y-auto pe-1">
              {groups.map((grp) => {
                if (grp.items.length === 0) return null;
                const Icon = grp.icon;
                return (
                  <div key={grp.key} className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t(`search.groups.${grp.key}`)}</span>
                      <Chip variant="neutral" size="sm">
                        {grp.items.length}
                      </Chip>
                    </div>
                    <div className="space-y-1">
                      {grp.items.map((entry) => {
                        const flatIndex = flatEntries.findIndex(
                          (f) => f.group === entry.group && f.id === entry.id,
                        );
                        const highlighted = flatIndex === safeActiveIdx;
                        return (
                          <button
                            key={`${entry.group}-${entry.id}`}
                            type="button"
                            onMouseEnter={() => setActiveIdx(flatIndex)}
                            onClick={() => selectEntry(entry)}
                            className={cn(
                              'flex w-full cursor-pointer flex-col rounded-2xl border px-3.5 py-2.5 text-start transition-colors',
                              highlighted
                                ? 'border-[var(--brand-teal)] bg-[var(--ice-halo-surface)]'
                                : 'border-transparent bg-[var(--surface-subtle)] hover:bg-[var(--surface)]',
                            )}
                          >
                            <span className="text-sm font-bold text-[var(--text)]">
                              {entry.title}
                            </span>
                            <span className="text-xs text-[var(--text-muted)] truncate">
                              {entry.meta}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        <p className="text-[11px] text-[var(--text-muted)]">{t('search.shortcutHint')}</p>
      </div>
    </Modal>
  );
}
