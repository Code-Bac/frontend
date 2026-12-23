import { useState } from 'react';
import { Wrench, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, type DevPresetRole } from '../../app/providers/AuthProvider';
import { useToast } from '../../app/providers/ToastProvider';
import { env } from '../../lib/env';
import { cn } from '../../lib/utils/cn';

export function DevRoleSwitcher() {
  const { t } = useTranslation('common');
  const {
    user,
    switchDevRole,
    coldStartActive,
    setColdStartOverride,
    offlineOverride,
    setOfflineOverride,
    triggerSessionExpiredPreview,
  } = useAuth();
  const { pushRateLimitToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  if (!env.isDev && !env.useMocks) {
    return null;
  }

  const isStudentApp = location.pathname.startsWith('/app');

  const handleSelectRole = (preset: DevPresetRole) => {
    switchDevRole(preset);
    if (preset === 'student' || preset === 'student-sec2') navigate('/app/dashboard');
    else if (preset === 'student-first') navigate('/app/welcome');
    else if (preset === 'admin') navigate('/admin');
    else if (preset === 'parent') navigate('/parent');
    else if (preset === 'reviewer') navigate('/reviewer');
    else navigate('/');
    setOpen(false);
  };

  return (
    <div
      className={cn(
        'fixed start-3 z-50',
        isStudentApp ? 'bottom-20 lg:bottom-4' : 'bottom-3 lg:bottom-4',
      )}
    >
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t('dev.switcherTitle')}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--bezel-border)] bg-[var(--bezel)] px-3.5 py-2 text-xs font-mono font-bold text-[var(--ice-halo)] shadow-bezel hover:bg-[var(--surface-teal)] transition-colors cursor-pointer"
        >
          <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{user ? user.role : t('dev.guest')}</span>
        </button>
      ) : (
        <div className="w-72 rounded-[24px] border border-[var(--bezel-border)] bg-[var(--bezel)] p-4 text-[var(--text-on-bezel)] shadow-bezel animate-pop">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-xs font-bold text-[var(--ice-halo)]">
              {t('dev.switcherTitle')}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t('close')}
              className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted-on-bezel)]">
                {t('dev.role')}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'guest', label: t('dev.guest') },
                    { id: 'student', label: t('dev.student') },
                    { id: 'student-sec2', label: t('dev.studentSec2') },
                    { id: 'student-first', label: t('dev.studentFirstLogin') },
                    { id: 'admin', label: t('dev.admin') },
                    { id: 'parent', label: t('dev.parent') },
                    { id: 'reviewer', label: t('dev.reviewer') },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectRole(item.id)}
                    className={cn(
                      'rounded-xl px-2.5 py-1.5 text-start font-bold transition-colors cursor-pointer',
                      'bg-white/10 hover:bg-[var(--surface-teal)]',
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted-on-bezel)]">
                {t('dev.simulate')}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setOfflineOverride(offlineOverride ? null : true)}
                  className={cn(
                    'rounded-xl px-2.5 py-1.5 text-start font-semibold cursor-pointer',
                    offlineOverride
                      ? 'bg-[var(--danger-surface)] text-[var(--danger-ink)]'
                      : 'bg-white/10',
                  )}
                >
                  {t('dev.offline')}
                </button>
                <button
                  type="button"
                  onClick={() => setColdStartOverride(coldStartActive ? null : true)}
                  className={cn(
                    'rounded-xl px-2.5 py-1.5 text-start font-semibold cursor-pointer',
                    coldStartActive
                      ? 'bg-[var(--butter-surface)] text-[var(--butter-ink)]'
                      : 'bg-white/10',
                  )}
                >
                  {t('dev.coldStart')}
                </button>
                <button
                  type="button"
                  onClick={() => pushRateLimitToast(15)}
                  className="rounded-xl bg-white/10 px-2.5 py-1.5 text-start font-semibold hover:bg-white/20 cursor-pointer"
                >
                  {t('dev.rateLimit')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    triggerSessionExpiredPreview();
                  }}
                  className="rounded-xl bg-white/10 px-2.5 py-1.5 text-start font-semibold hover:bg-white/20 cursor-pointer"
                >
                  {t('dev.sessionExpired')}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--bezel-border)]">
              <Link
                to="/dev/components"
                onClick={() => setOpen(false)}
                className="rounded-full bg-[var(--ice-halo)] px-3 py-1 text-[11px] font-bold text-[var(--vantablack)]"
              >
                {t('dev.showcase')}
              </Link>
              <Link
                to="/403"
                onClick={() => setOpen(false)}
                className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-mono"
              >
                403
              </Link>
              <Link
                to="/503"
                onClick={() => setOpen(false)}
                className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-mono"
              >
                503
              </Link>
              <Link
                to="/missing-page"
                onClick={() => setOpen(false)}
                className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-mono"
              >
                404
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
