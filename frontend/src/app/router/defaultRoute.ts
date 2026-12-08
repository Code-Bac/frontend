import type { UserSummary } from '../../lib/api/types';

export function getDefaultRouteForUser(user: UserSummary): string {
  if (user.role === 'Admin') return '/admin';
  if (user.role === 'Student') {
    return user.isFirstLogin ? '/app/welcome' : '/app/dashboard';
  }
  if (user.role === 'Parent') return '/parent';
  if (user.role === 'Reviewer') return '/reviewer';
  return '/';
}
