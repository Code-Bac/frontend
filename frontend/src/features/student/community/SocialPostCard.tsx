import { Bookmark, CheckCircle2, Heart, MessageCircle, Share2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Chip, ClayAvatar } from '../../../components/ui';
import { cn } from '../../../lib/utils/cn';
import { pickLocalized } from '../../../lib/utils/format';
import type { CommunityPostSummary } from '../types';
import { formatRelativeTime } from './communityUtils';

export interface SocialPostCardProps {
  post: CommunityPostSummary;
  isSaved: boolean;
  likePending?: boolean;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onShare: (postId: string) => void;
}

export function SocialPostCard({
  post,
  isSaved,
  likePending = false,
  onToggleLike,
  onToggleSave,
  onShare,
}: SocialPostCardProps) {
  const { t, i18n } = useTranslation('student');
  const lessonLabel = post.lessonTitle
    ? pickLocalized(post.lessonTitle, post.lessonTitleAr, i18n.language)
    : null;
  const likesCount = post.likesCount ?? 0;
  const liked = Boolean(post.likedByMe);

  return (
    <article className="rounded-[26px] border border-[var(--border-subtle)] bg-[var(--surface)] p-4 shadow-bento transition-all hover:border-[var(--border-active)] sm:p-5">
      {/* Author Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[var(--surface-subtle)] ring-2 ring-[var(--border-subtle)]">
            <ClayAvatar avatarKey={post.authorAvatarKey} className="h-10 w-10" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="truncate text-sm font-extrabold text-[var(--text)]">
                {post.authorName}
              </span>
              <span className="text-xs text-[var(--text-muted)]">•</span>
              <time
                dateTime={post.createdAt}
                className="text-xs font-medium text-[var(--text-muted)]"
              >
                {formatRelativeTime(post.createdAt, i18n.language)}
              </time>
            </div>
            {lessonLabel && (
              <div className="mt-1">
                <Chip variant="ice" size="sm" className="max-w-full truncate">
                  {lessonLabel}
                </Chip>
              </div>
            )}
          </div>
        </div>

        {post.hasBestAnswer && (
          <Chip
            variant="success"
            size="sm"
            icon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
            className="whitespace-nowrap"
          >
            {t('community.answeredBadge')}
          </Chip>
        )}
      </div>

      {/* Main Post Body (clickable link to thread) */}
      <Link to={`/app/community/${post.id}`} className="group mt-3.5 block space-y-2.5">
        <h2 className="text-base font-extrabold leading-snug text-[var(--text)] transition-colors group-hover:text-[var(--brand-teal)] sm:text-lg">
          {post.title}
        </h2>

        {post.contentExcerpt && (
          <p className="line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
            {post.contentExcerpt}
          </p>
        )}

        {post.codeSnippet && (
          <div
            dir="ltr"
            className="overflow-hidden rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel)] text-[var(--text-on-bezel)]"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-1.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--lavender-card)]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--butter-pill)]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--ice-halo)]/80" />
              </div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted-on-bezel)]">
                {post.codeSnippet.language}
              </span>
            </div>
            <pre className="code-scroll overflow-x-auto px-3.5 py-3 font-mono text-xs leading-relaxed text-[var(--ice-halo)]">
              <code>{post.codeSnippet.code}</code>
            </pre>
          </div>
        )}
      </Link>

      {/* Best Answer Peek */}
      {post.bestAnswerPreview && (
        <Link
          to={`/app/community/${post.id}#answers`}
          className="mt-3.5 flex items-start gap-2.5 rounded-2xl border border-[var(--success-border)]/70 bg-[var(--success-surface)]/30 px-3.5 py-2.5 transition-colors hover:bg-[var(--success-surface)]/50"
        >
          <div className="mt-0.5 h-6 w-6 shrink-0 overflow-hidden rounded-full bg-[var(--surface)]">
            <ClayAvatar avatarKey={post.bestAnswerPreview.authorAvatarKey} className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1 text-xs">
            <span className="font-extrabold text-[var(--success-ink)]">
              {t('community.feed.bestAnswerBy', { name: post.bestAnswerPreview.authorName })}
            </span>
            <p className="mt-0.5 line-clamp-2 text-[var(--text-secondary)]">
              {post.bestAnswerPreview.content}
            </p>
          </div>
        </Link>
      )}

      {/* Social Engagement Action Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={likePending}
            aria-pressed={liked}
            onClick={() => onToggleLike(post.id)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold tabular-nums transition-all active:scale-95 disabled:opacity-60',
              liked
                ? 'bg-[var(--danger-surface)] text-[var(--danger-ink)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]',
            )}
          >
            <Heart className={cn('h-4 w-4', liked && 'fill-current')} aria-hidden="true" />
            <span>{likesCount}</span>
            <span className="sr-only sm:not-sr-only">{t('community.actions.helpful')}</span>
          </button>

          <Link
            to={`/app/community/${post.id}#answers`}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold tabular-nums text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{post.answerCount}</span>
            <span className="sr-only sm:not-sr-only">{t('community.actions.answers')}</span>
          </Link>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-pressed={isSaved}
            aria-label={isSaved ? t('community.actions.unsave') : t('community.actions.save')}
            title={isSaved ? t('community.actions.unsave') : t('community.actions.save')}
            onClick={() => onToggleSave(post.id)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold transition-all active:scale-95',
              isSaved
                ? 'bg-[var(--butter-surface)] text-[var(--butter-ink)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]',
            )}
          >
            <Bookmark className={cn('h-4 w-4', isSaved && 'fill-current')} aria-hidden="true" />
            <span className="hidden sm:inline">
              {isSaved ? t('community.actions.saved') : t('community.actions.save')}
            </span>
          </button>

          <button
            type="button"
            aria-label={t('community.actions.share')}
            title={t('community.actions.share')}
            onClick={() => onShare(post.id)}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
