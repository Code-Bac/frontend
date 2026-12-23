import { useState } from 'react';
import { BookMarked, LayoutGrid, List, RotateCw, Search } from 'lucide-react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useDebouncedUrlSearch } from '../../../hooks/useDebouncedUrlSearch';
import {
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  Skeleton,
} from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import { pickLocalized } from '../../../lib/utils/format';
import { studentApi } from '../api/studentApi';
import { useAllowedGradeScope, useStudentGradeKey } from '../hooks/useStudentQueries';
import type { GlossaryTermDto } from '../types';

function GlossaryFlipCard({
  term,
  isAr,
  tapLabel,
}: {
  term: GlossaryTermDto;
  isAr: boolean;
  tapLabel: string;
}) {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      type="button"
      aria-pressed={flipped}
      onClick={() => setFlipped((prev) => !prev)}
      className="perspective-900 block h-48 w-full cursor-pointer text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-3xl"
    >
      <div className={cn('flip-inner', flipped && 'is-flipped')}>
        {/* Front */}
        <div
          aria-hidden={flipped}
          className="flip-face flex flex-col justify-between rounded-3xl border border-[var(--lavender-border)] bg-[var(--lavender-surface)] p-5 shadow-bento"
        >
          <div className="flex items-center justify-between gap-2">
            <Chip variant="lavender" size="sm" mono>
              EN ↔ AR
            </Chip>
            <RotateCw className="h-4 w-4 text-[var(--lavender-ink)]" aria-hidden="true" />
          </div>

          <div className="space-y-1">
            <div className="text-lg font-extrabold text-[var(--text)]" dir="ltr">
              {term.termEn}
            </div>
            <div className="text-base font-bold text-[var(--lavender-ink)]" dir="rtl">
              {term.termAr}
            </div>
          </div>

          <span className="text-xs font-semibold text-[var(--text-secondary)]">{tapLabel}</span>
        </div>

        {/* Back */}
        <div
          aria-hidden={!flipped}
          className="flip-face flip-back flex flex-col justify-between rounded-3xl border border-[var(--bezel-border)] bg-[var(--bezel)] p-5 text-[var(--text-on-bezel)] shadow-bento"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'text-xs font-bold tracking-wider text-[var(--butter-pill)]',
                !isAr && 'font-mono uppercase',
              )}
              dir={isAr ? 'rtl' : 'ltr'}
            >
              {isAr ? term.termAr : term.termEn}
            </span>
            <RotateCw className="h-4 w-4 text-[var(--text-muted-on-bezel)]" aria-hidden="true" />
          </div>

          <p className="line-clamp-4 text-xs sm:text-sm leading-relaxed text-[var(--text-on-bezel)]">
            {isAr ? term.definitionAr : term.definitionEn}
          </p>

          <p
            className={cn('line-clamp-1 text-[11px] text-[var(--ice-halo)]', isAr && 'font-mono')}
            dir={isAr ? 'ltr' : 'rtl'}
          >
            {isAr ? term.termEn : term.termAr}
          </p>
        </div>
      </div>
    </button>
  );
}

export function GlossaryPage() {
  const { t, i18n } = useTranslation('student');
  const isAr = i18n.language.startsWith('ar');
  const {
    searchParams,
    setSearchParams,
    value: searchInput,
    debouncedValue: debouncedSearch,
    onChange: setSearchInput,
  } = useDebouncedUrlSearch(250);

  const rawLessonId = searchParams.get('lesson') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards');

  const gradeScope = useAllowedGradeScope();
  const { units } = gradeScope;
  const gradeKey = useStudentGradeKey();
  const lessonId =
    rawLessonId && (!gradeScope.isReady || gradeScope.lessonIds.has(rawLessonId))
      ? rawLessonId
      : '';

  const glossaryQuery = useQuery({
    queryKey: ['student', 'glossaryPage', gradeKey, { search: debouncedSearch, lessonId, page }],
    queryFn: () =>
      studentApi.getGlossary({
        search: debouncedSearch || undefined,
        lessonId: lessonId || undefined,
        page,
        pageSize: 12,
      }),
    placeholderData: keepPreviousData,
  });

  const handleLessonChange = (nextLessonId: string) => {
    const next = new URLSearchParams(searchParams);
    if (nextLessonId) next.set('lesson', nextLessonId);
    else next.delete('lesson');
    next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const handlePageChange = (nextPage: number) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage <= 1) next.delete('page');
    else next.set('page', String(nextPage));
    setSearchParams(next, { replace: true });
  };

  const lessonOptions = [
    { value: '', label: t('glossary.allLessons') },
    ...units.flatMap((u) =>
      u.lessons.map((l) => ({
        value: l.id,
        label: pickLocalized(l.title, l.titleAr, i18n.language),
      })),
    ),
  ];

  const items = glossaryQuery.data?.items ?? [];
  const totalCount = glossaryQuery.data?.totalCount ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--lavender-surface)] text-[var(--lavender-ink)]">
              <BookMarked className="h-5 w-5" aria-hidden="true" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">
              {t('glossary.title')}
            </h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{t('glossary.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Chip variant="ice" size="md" className="tabular-nums">
            {t('glossary.termsCount', { count: totalCount })}
          </Chip>

          <div
            role="group"
            aria-label={t('glossary.viewModeLabel')}
            className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-1 text-xs font-bold"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'cards'}
              onClick={() => setViewMode('cards')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors',
                viewMode === 'cards'
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('glossary.viewCards')}</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors',
                viewMode === 'list'
                  ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text)]',
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('glossary.viewList')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <Card padding="md">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-8">
            <Input
              aria-label={t('glossary.searchPlaceholder')}
              placeholder={t('glossary.searchPlaceholder')}
              startIcon={<Search className="h-4 w-4" aria-hidden="true" />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              aria-label={t('glossary.allLessons')}
              value={lessonId}
              onChange={(e) => handleLessonChange(e.target.value)}
              options={lessonOptions}
            />
          </div>
        </div>
      </Card>

      {glossaryQuery.isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton variant="card" className="h-48" />
          <Skeleton variant="card" className="h-48" />
          <Skeleton variant="card" className="h-48" />
        </div>
      ) : glossaryQuery.isError ? (
        <ErrorState onRetry={() => void glossaryQuery.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<BookMarked className="h-6 w-6" aria-hidden="true" />}
          title={t('glossary.emptyTitle')}
          description={t('glossary.emptyDesc')}
        />
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((term) => (
            <GlossaryFlipCard
              key={term.id}
              term={term}
              isAr={isAr}
              tapLabel={t('glossary.tapToFlip')}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((term) => (
            <Card key={term.id} padding="md" className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-base font-extrabold text-[var(--text)]" dir="ltr">
                    {term.termEn}
                  </span>
                  <span className="text-base font-extrabold text-[var(--brand-teal)]" dir="rtl">
                    {term.termAr}
                  </span>
                </div>
                <Chip variant="lavender" size="sm" mono>
                  EN ↔ AR
                </Chip>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <p
                  className="rounded-2xl bg-[var(--surface-subtle)] p-3 text-[var(--text-secondary)]"
                  dir="ltr"
                >
                  {term.definitionEn}
                </p>
                <p
                  className="rounded-2xl bg-[var(--surface-subtle)] p-3 text-[var(--text-secondary)]"
                  dir="rtl"
                >
                  {term.definitionAr}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {glossaryQuery.data && glossaryQuery.data.totalCount > glossaryQuery.data.pageSize && (
        <Pagination
          page={page}
          pageSize={glossaryQuery.data.pageSize}
          totalCount={glossaryQuery.data.totalCount}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
