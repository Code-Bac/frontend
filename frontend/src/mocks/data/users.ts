import type { StreakSummary, UserSummary } from '../../lib/api/types';

export interface MockAccount extends UserSummary {
  password: string;
  emailVerified: boolean;
  isActive: boolean;
  lockedSeconds?: number;
  streak: StreakSummary;
}

export const MOCK_ACCOUNTS: MockAccount[] = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    fullName: 'Youssef Adel',
    email: 'youssef@codebac.eg',
    password: 'BacStudent@2026',
    role: 'Student',
    gender: 'Male',
    avatarKey: 'youssef',
    leaderboardOptIn: true,
    totalPoints: 420,
    isFirstLogin: false,
    emailVerified: true,
    isActive: true,
    streak: { current: 14, longest: 21 },
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    fullName: 'Salma Tarek',
    email: 'salma@codebac.eg',
    password: 'BacStudent@2026',
    role: 'Student',
    gender: 'Female',
    avatarKey: 'salma',
    leaderboardOptIn: false,
    totalPoints: 0,
    isFirstLogin: true,
    emailVerified: true,
    isActive: true,
    streak: { current: 1, longest: 1 },
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    fullName: 'Hisham Mansour',
    email: 'admin@codebac.eg',
    password: 'BacAdmin@2026',
    role: 'Admin',
    gender: 'Male',
    avatarKey: 'kamal',
    emailVerified: true,
    isActive: true,
    streak: { current: 5, longest: 12 },
  },
  {
    id: '44444444-4444-4444-8444-444444444444',
    fullName: 'Omar Khaled',
    email: 'unverified@codebac.eg',
    password: 'BacStudent@2026',
    role: 'Student',
    avatarKey: 'omar',
    isFirstLogin: true,
    emailVerified: false,
    isActive: true,
    streak: { current: 0, longest: 0 },
  },
  {
    id: '55555555-5555-4555-8555-555555555555',
    fullName: 'Karim Nabil',
    email: 'suspended@codebac.eg',
    password: 'BacStudent@2026',
    role: 'Student',
    avatarKey: 'karim',
    isFirstLogin: false,
    emailVerified: true,
    isActive: false,
    streak: { current: 2, longest: 6 },
  },
  {
    id: '66666666-6666-4666-8666-666666666666',
    fullName: 'Mariam Hassan',
    email: 'locked@codebac.eg',
    password: 'BacStudent@2026',
    role: 'Student',
    avatarKey: 'mariam',
    isFirstLogin: false,
    emailVerified: true,
    isActive: true,
    lockedSeconds: 45,
    streak: { current: 3, longest: 8 },
  },
];
