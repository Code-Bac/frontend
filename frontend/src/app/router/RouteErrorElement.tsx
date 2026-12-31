import { Link, useRouteError } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ErrorState } from '../../components/ui';
import { getApiErrorMessage } from '../../lib/api/errorMessages';
import { ApiError } from '../../lib/api/types';

export function RouteErrorElement() {
  const { t } = useTranslation('common');
  const err = useRouteError();
  const message = err instanceof ApiError ? getApiErrorMessage(err) : t('somethingWentWrong');

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--bg)] p-6">
      <div className="w-full max-w-md space-y-4 text-center">
        <ErrorState message={message} onRetry={() => window.location.reload()} />
        <Link
          to="/"
          className="inline-block text-xs font-bold text-[var(--brand-teal)] underline underline-offset-4"
        >
          {t('backHome')}
        </Link>
      </div>
    </div>
  );
}
