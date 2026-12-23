import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useMatch } from 'react-router-dom';
import { Codo } from '../../../components/codo';
import { cn } from '../../../lib/utils/cn';
import { useCodo, useIsCodoHiddenRoute } from './codoStore';

const GREETING_STORAGE_KEY = 'codebac.codoGreeted';

function hasSeenGreeting(): boolean {
  try {
    return window.sessionStorage.getItem(GREETING_STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

function markGreetingSeen(): void {
  try {
    window.sessionStorage.setItem(GREETING_STORAGE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

export function CodoLauncher() {
  const { t } = useTranslation('student');
  const { isOpen, openCodo } = useCodo();
  const isHidden = useIsCodoHiddenRoute();
  const lessonMatch = useMatch('/app/lessons/:lessonId');
  const currentLessonId = lessonMatch?.params.lessonId;

  const [showGreeting, setShowGreeting] = useState(() => !hasSeenGreeting());
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (isHidden || !showGreeting) return;
    markGreetingSeen();
    const timer = window.setTimeout(() => {
      setShowGreeting(false);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [isHidden, showGreeting]);

  if (isHidden) return null;

  const handleOpen = () => {
    setShowGreeting(false);
    markGreetingSeen();
    openCodo({ lessonId: currentLessonId });
  };

  return (
    <div
      data-testid="codo-launcher"
      className="pointer-events-none fixed end-4 bottom-24 z-30 flex flex-col items-end gap-2 lg:bottom-6"
    >
      {/* One-time greeting bubble */}
      {showGreeting && !isOpen && (
        <div
          role="status"
          className="pointer-events-auto relative flex max-w-[240px] items-start gap-2 rounded-2xl rounded-ee-sm border border-[var(--border-teal-subtle)] bg-[var(--surface)] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-[var(--text)] shadow-lifted animate-pop"
        >
          <p className="flex-1">{t('codo.greeting')}</p>
          <button
            type="button"
            onClick={() => {
              setShowGreeting(false);
              markGreetingSeen();
            }}
            aria-label={t('codo.dismissGreeting')}
            className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Floating transparent Codo trigger */}
      <div className="pointer-events-none relative flex items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none rounded-full border border-[var(--border-teal-subtle)] bg-[var(--ice-halo-surface)] px-3 py-1.5 text-xs font-extrabold text-[var(--ice-halo-ink)] shadow-bento transition-all duration-200',
            hovered && !isOpen
              ? 'translate-y-0 opacity-100'
              : 'translate-y-1 opacity-0',
          )}
        >
          {t('codo.fabLabel')}
        </span>

        <button
          type="button"
          onClick={handleOpen}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          aria-label={t('codo.fabLabel')}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="pointer-events-auto group relative flex cursor-pointer items-center justify-center rounded-full bg-transparent p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
        >
          <Codo
            size="md"
            mood={showGreeting || hovered ? 'wave' : 'idle'}
            showGlyphs
            interactive
          />
        </button>
      </div>
    </div>
  );
}
