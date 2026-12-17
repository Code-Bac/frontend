import { Headphones, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { formatClock } from '../focus/soundCatalog';
import { useStudyFocus } from '../focus/useStudyFocus';

export function MiniFocusPill() {
  const { t } = useTranslation('student');
  const location = useLocation();
  const {
    isRunning,
    remainingSeconds,
    activeTrackId,
    volume,
    muted,
    toggleRunning,
    toggleMuted,
    phase,
  } = useStudyFocus();

  const isOnFocusPage = location.pathname === '/app/focus';
  const hasActiveSession = isRunning || activeTrackId !== null;
  const isSilent = muted || volume === 0;

  if (isOnFocusPage || !hasActiveSession) {
    return null;
  }

  const trackTitle = activeTrackId ? t(`focus.tracks.${activeTrackId}.title`) : null;

  return (
    <div
      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-teal-subtle)] bg-[var(--bezel)] px-2 py-1 text-[var(--text-on-bezel)] shadow-sm animate-pop"
      role="region"
      aria-label={t('focus.miniPill.regionLabel')}
    >
      <Link
        to="/app/focus"
        aria-label={t('focus.miniPill.openStudio')}
        className="inline-flex items-center gap-1.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold transition-colors hover:text-[var(--ice-halo)]"
        title={t('focus.miniPill.openStudio')}
      >
        <Headphones
          className={
            activeTrackId && !isSilent
              ? 'h-3.5 w-3.5 shrink-0 text-[var(--lavender-card)]'
              : 'h-3.5 w-3.5 shrink-0 text-[var(--ice-halo)]'
          }
          aria-hidden="true"
        />
        {isRunning ? (
          <span className="font-mono tabular-nums" dir="ltr">
            {formatClock(remainingSeconds)}
          </span>
        ) : (
          <span className="hidden max-w-[96px] truncate sm:inline">{trackTitle}</span>
        )}
      </Link>

      {isRunning && (
        <button
          type="button"
          onClick={toggleRunning}
          aria-label={t('focus.controls.pause')}
          title={t('focus.controls.pause')}
          className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/10 text-[var(--butter-pill)] transition-colors hover:bg-white/20"
        >
          <Pause className="h-3 w-3" aria-hidden="true" />
        </button>
      )}

      {!isRunning && phase !== 'sleep' && activeTrackId && (
        <button
          type="button"
          onClick={toggleRunning}
          aria-label={t('focus.controls.start')}
          title={t('focus.controls.start')}
          className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/10 text-[var(--ice-halo)] transition-colors hover:bg-white/20"
        >
          <Play className="h-3 w-3" aria-hidden="true" />
        </button>
      )}

      {activeTrackId && (
        <button
          type="button"
          onClick={toggleMuted}
          aria-label={isSilent ? t('focus.audio.unmute') : t('focus.audio.mute')}
          title={isSilent ? t('focus.audio.unmute') : t('focus.audio.mute')}
          className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/10 text-[var(--text-on-bezel)] transition-colors hover:bg-white/20"
        >
          {isSilent ? (
            <VolumeX className="h-3 w-3 text-[#fda4af]" aria-hidden="true" />
          ) : (
            <Volume2 className="h-3 w-3 text-[var(--ice-halo)]" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}
