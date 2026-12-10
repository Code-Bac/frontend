import type { StreakSummary, UserSummary } from '../lib/api/types';
import { MOCK_ACCOUNTS } from './data/users';

export type DevPresetRole = 'guest' | 'student' | 'student-first' | 'admin' | 'parent' | 'reviewer';

export interface DevPresetSession {
  accessToken: string;
  user: UserSummary;
  streak: StreakSummary;
}

export async function activateDevPresetSession(
  preset: Exclude<DevPresetRole, 'guest'>,
): Promise<DevPresetSession | null> {
  const emailMap: Record<Exclude<DevPresetRole, 'guest'>, string> = {
    student: 'youssef@codebac.eg',
    'student-first': 'salma@codebac.eg',
    admin: 'admin@codebac.eg',
    parent: 'parent@codebac.eg',
    reviewer: 'reviewer@codebac.eg',
  };
  const account = MOCK_ACCOUNTS.find((a) => a.email === emailMap[preset]);
  if (!account) return null;

  const { setMockActiveSession } = await import('./handlers/auth');
  setMockActiveSession(account.id);

  return {
    accessToken: `mock-jwt.${account.id}.${Date.now()}`,
    user: {
      id: account.id,
      fullName: account.fullName,
      email: account.email,
      role: account.role,
      gender: account.gender,
      avatarKey: account.avatarKey,
      leaderboardOptIn: account.leaderboardOptIn,
      totalPoints: account.totalPoints,
      isFirstLogin: account.isFirstLogin,
    },
    streak: account.streak,
  };
}

export async function clearDevPresetSession(): Promise<void> {
  const { setMockActiveSession } = await import('./handlers/auth');
  setMockActiveSession(null);
}
