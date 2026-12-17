import { Award, Flame, Hash, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Chip, ClayAvatar } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import type { CommunityTopHelper } from '../types';

interface TopicOption {
  id: string;
  label: string;
}

export interface CommunityDiscoveryRailProps {
  topics: TopicOption[];
  selectedLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  topHelpers: CommunityTopHelper[];
  totalPostsCount: number;
  solvedPostsCount: number;
}

export function CommunityDiscoveryRail({
  topics,
  selectedLessonId,
  onSelectLesson,
  topHelpers,
  totalPostsCount,
  solvedPostsCount,
}: CommunityDiscoveryRailProps) {
  const { t } = useTranslation('student');

  return (
    <aside aria-label={t('community.rail.ariaLabel')} className="space-y-4 xl:sticky xl:top-24">
      {/* Top Helpers Card (only rendered when backed by real helper data) */}
      {topHelpers.length > 0 && (
        <div className="rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface)] p-4 shadow-bento sm:p-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--butter-surface)] text-[var(--butter-ink)]">
                <Award className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm font-extrabold text-[var(--text)]">
                {t('community.rail.topHelpersTitle')}
              </h2>
            </div>
            <Chip variant="butter" size="sm">
              {t('community.rail.thisWeek')}
            </Chip>
          </div>

          <ul className="space-y-2.5">
            {topHelpers.map((helper, idx) => (
              <li
                key={helper.authorId}
                className="flex items-center justify-between gap-2.5 rounded-2xl bg-[var(--surface-subtle)] px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] font-mono text-[10px] font-extrabold text-[var(--text-secondary)]">
                    {idx + 1}
                  </span>
                  <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[var(--surface)]">
                    <ClayAvatar avatarKey={helper.authorAvatarKey} className="h-8 w-8" />
                  </div>
                  <span className="truncate text-xs font-extrabold text-[var(--text)]">
                    {helper.authorName}
                  </span>
                </div>
                <Chip variant="success" size="sm" className="whitespace-nowrap tabular-nums">
                  {t('community.rail.solvedCount', { count: helper.solvedCount })}
                </Chip>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Active Curriculum Topics */}
      {topics.length > 0 && (
        <div className="rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface)] p-4 shadow-bento sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--ice-halo-surface)] text-[var(--ice-halo-ink)]">
                <Hash className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm font-extrabold text-[var(--text)]">
                {t('community.rail.activeTopicsTitle')}
              </h2>
            </div>
            {selectedLessonId && (
              <button
                type="button"
                onClick={() => onSelectLesson('')}
                className="cursor-pointer text-[11px] font-bold text-[var(--brand-teal)] hover:underline"
              >
                {t('community.rail.clearTopic')}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {topics.slice(0, 8).map((topic) => {
              const active = selectedLessonId === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectLesson(active ? '' : topic.id)}
                  className={cn(
                    'cursor-pointer rounded-full border px-3 py-1.5 text-xs font-bold transition-all',
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)] shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--brand-teal)] hover:text-[var(--text)]',
                  )}
                >
                  {topic.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Community Pulse & Q&A Tip Card */}
      <div className="rounded-[26px] border border-[var(--bezel-border)] bg-[var(--bezel)] p-5 text-[var(--text-on-bezel)] shadow-bezel">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-[var(--butter-pill)]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="text-sm font-extrabold">{t('community.rail.tipTitle')}</h2>
        </div>

        <p className="text-xs leading-relaxed text-[var(--text-muted-on-bezel)]">
          {t('community.rail.tipBody')}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
          <div className="rounded-xl bg-white/5 px-3 py-2">
            <span className="block text-[10px] font-semibold text-[var(--text-muted-on-bezel)]">
              {t('community.rail.totalQuestions')}
            </span>
            <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-base font-extrabold text-[var(--ice-halo)] tabular-nums">
              <Flame className="h-3.5 w-3.5 text-[var(--butter-pill)]" aria-hidden="true" />
              {totalPostsCount}
            </span>
          </div>
          <div className="rounded-xl bg-white/5 px-3 py-2">
            <span className="block text-[10px] font-semibold text-[var(--text-muted-on-bezel)]">
              {t('community.rail.solvedQuestions')}
            </span>
            <span className="mt-0.5 block font-mono text-base font-extrabold text-[var(--butter-pill)] tabular-nums">
              {solvedPostsCount}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
