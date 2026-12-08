import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { SystemLayout } from '../../../components/layout/SystemLayout';
import { Chip, ClayAvatar } from '../../../components/ui';

type SystemStatusCode = '404' | '403' | '503';

function SystemIllustration({ code }: { code: SystemStatusCode }) {
  const terminalText =
    code === '404' ? 'ERR_PAGE_404' : code === '403' ? 'AUTH_403_LOCKED' : 'SVC_503_WAKING';

  return (
    <div
      className="relative mx-auto flex max-w-xs items-center justify-center py-4"
      aria-hidden="true"
    >
      <div className="rounded-[24px] border border-[var(--bezel-border)] bg-[var(--bezel)] px-5 py-4 text-[var(--text-on-bezel)] shadow-bezel">
        <div className="mb-2 flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--lavender-card)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--butter-pill)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--ice-halo)]" />
          <span className="ms-2 font-mono text-[10px] text-[var(--text-muted-on-bezel)]">
            status.py
          </span>
        </div>
        <div className="font-mono text-xs text-[var(--ice-halo)]" dir="ltr">
          &gt; raise Status({code})
        </div>
        <div className="mt-1 font-mono text-[11px] text-[var(--butter-pill)]" dir="ltr">
          # {terminalText}
        </div>
      </div>

      <div className="-ms-5 mt-8 h-16 w-16 overflow-hidden rounded-full border-2 border-[var(--surface)] bg-[var(--lavender-surface)] shadow-lifted">
        <ClayAvatar
          avatarKey={code === '403' ? 'kamal' : code === '503' ? 'salma' : 'omar'}
          className="h-16 w-16"
        />
      </div>
    </div>
  );
}

export function SystemErrorPage({ code }: { code: SystemStatusCode }) {
  const { t } = useTranslation(['auth', 'common']);

  const titleKey =
    code === '404'
      ? 'system.notFoundTitle'
      : code === '403'
        ? 'system.forbiddenTitle'
        : 'system.unavailableTitle';

  const descKey =
    code === '404'
      ? 'system.notFoundDesc'
      : code === '403'
        ? 'system.forbiddenDesc'
        : 'system.unavailableDesc';

  return (
    <SystemLayout>
      <div className="space-y-4">
        <SystemIllustration code={code} />

        <div>
          <Chip variant={code === '403' ? 'danger' : code === '503' ? 'butter' : 'lavender'} mono>
            HTTP {code}
          </Chip>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text)]">{t(titleKey)}</h1>
        <p className="mx-auto max-w-md text-sm text-[var(--text-secondary)] leading-relaxed">
          {t(descKey)}
        </p>

        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-7 py-2.5 text-sm font-bold text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] transition-all"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            <span>{t('backHome', { ns: 'common' })}</span>
          </Link>
        </div>
      </div>
    </SystemLayout>
  );
}
