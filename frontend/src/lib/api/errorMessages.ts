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
