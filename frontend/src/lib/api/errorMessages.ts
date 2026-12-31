import i18n from '../../i18n';
import { ApiError } from './types';

const MAX_ERROR_DETAIL_LENGTH = 300;

function sanitizeApiDetail(detail: string | undefined): string | null {
  if (!detail) return null;
  const trimmed = detail.trim();
  if (!trimmed) return null;
  return trimmed.length > MAX_ERROR_DETAIL_LENGTH
    ? `${trimmed.slice(0, MAX_ERROR_DETAIL_LENGTH - 1)}…`
    : trimmed;
}

export function getApiErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const key = `errors:${err.code}`;
    if (i18n.exists(key)) {
      return i18n.t(key);
    }
    const safeDetail = sanitizeApiDetail(err.detail);
    if (safeDetail) {
      return safeDetail;
    }
    return i18n.t('errors:UNKNOWN_ERROR');
  }
  return i18n.t('errors:UNKNOWN_ERROR');
}

export type ApiErrorMessageDescriptor =
  | { type: 'translation'; key: string }
  | { type: 'text'; message: string };

export function getApiErrorMessageDescriptor(err: unknown): ApiErrorMessageDescriptor {
  if (err instanceof ApiError) {
    const key = `errors:${err.code}`;

    if (i18n.exists(key)) {
      return { type: 'translation', key };
    }

    const safeDetail = sanitizeApiDetail(err.detail);
    if (safeDetail) {
      return { type: 'text', message: safeDetail };
    }

    return { type: 'translation', key: 'errors:UNKNOWN_ERROR' };
  }

  return { type: 'translation', key: 'errors:UNKNOWN_ERROR' };
}
