import i18n from '../../i18n';
import { ApiError } from './types';

export function getApiErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const key = `errors:${err.code}`;
    if (i18n.exists(key)) {
      return i18n.t(key);
    }
    if (err.detail) {
      return err.detail;
    }
    return i18n.t('errors:UNKNOWN_ERROR');
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return i18n.t('errors:UNKNOWN_ERROR');
}
export type ApiErrorMessageDescriptor =
  { type: 'translation'; key: string } | { type: 'text'; message: string };

export function getApiErrorMessageDescriptor(err: unknown): ApiErrorMessageDescriptor {
  if (err instanceof ApiError) {
    const key = `errors:${err.code}`;

    if (i18n.exists(key)) {
      return { type: 'translation', key };
    }

    if (err.detail) {
      return { type: 'text', message: err.detail };
    }

    return { type: 'translation', key: 'errors:UNKNOWN_ERROR' };
  }

  if (err instanceof Error && err.message) {
    return { type: 'text', message: err.message };
  }

  return { type: 'translation', key: 'errors:UNKNOWN_ERROR' };
}