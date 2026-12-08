import { delay, http, HttpResponse } from 'msw';
import { env } from '../../lib/env';
import { isStrongPassword } from '../../lib/validation/password';
import type { LoginResponse, UserSummary } from '../../lib/api/types';
import { MOCK_ACCOUNTS, type MockAccount } from '../data/users';

function cloneAccounts(): MockAccount[] {
  return MOCK_ACCOUNTS.map((a) => ({ ...a, streak: { ...a.streak } }));
}

let accounts: MockAccount[] = cloneAccounts();
let activeSessionAccountId: string | null = null;

function toUserSummary(account: MockAccount): UserSummary {
  return {
    id: account.id,
    fullName: account.fullName,
    email: account.email,
    role: account.role,
    gender: account.gender,
    avatarKey: account.avatarKey,
    leaderboardOptIn: account.leaderboardOptIn,
    totalPoints: account.totalPoints,
    isFirstLogin: account.isFirstLogin,
  };
}

function makeToken(accountId: string): string {
  return `mock-jwt.${accountId}.${Date.now()}`;
}

function getAccountFromAuthHeader(request: Request): MockAccount | null {
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer mock-jwt.')) {
    return null;
  }
  const parts = auth.replace('Bearer ', '').split('.');
  const accountId = parts[1];
  return accounts.find((a) => a.id === accountId) ?? null;
}

function problem(
  status: number,
  code: string,
  detail: string,
  extra?: { errors?: Record<string, string[]>; headers?: Record<string, string> },
) {
  return HttpResponse.json(
    {
      type: 'about:blank',
      title: code,
      status,
      code,
      detail,
      errors: extra?.errors,
      correlationId: `mock-${Date.now()}`,
    },
    {
      status,
      headers: extra?.headers,
    },
  );
}

export function resetMockAuthState(): void {
  accounts = cloneAccounts();
  activeSessionAccountId = null;
}

export function setMockActiveSession(accountId: string | null): void {
  activeSessionAccountId = accountId;
}

export const authHandlers = [
  http.post('*/api/v1/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (email === 'ratelimit@codebac.eg') {
      return problem(429, 'RATE_LIMITED', 'Too many login requests.', {
        headers: { 'Retry-After': '20' },
      });
    }

    const account = accounts.find((a) => a.email.toLowerCase() === email);
    if (!account) {
      return problem(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.');
    }

    if (account.lockedSeconds && account.lockedSeconds > 0) {
      return problem(429, 'ACCOUNT_LOCKED', 'Account temporarily locked.', {
        headers: { 'Retry-After': String(account.lockedSeconds) },
      });
    }

    if (!account.isActive) {
      return problem(403, 'ACCOUNT_SUSPENDED', 'Account suspended.');
    }

    if (!account.emailVerified) {
      return problem(403, 'EMAIL_NOT_VERIFIED', 'Email address is not verified.');
    }

    if (account.password !== password) {
      return problem(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.');
    }

    activeSessionAccountId = account.id;
    const response: LoginResponse = {
      accessToken: makeToken(account.id),
      expiresIn: 1800,
      user: toUserSummary(account),
      streak: account.streak,
      isFirstLogin: account.isFirstLogin,
    };

    return HttpResponse.json(response, { status: 200 });
  }),

  http.post('*/api/v1/auth/register/student', async ({ request }) => {
    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    };

    const fullName = (body.fullName || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';
    const confirmPassword = body.confirmPassword || '';

    const fieldErrors: Record<string, string[]> = {};
    if (fullName.length < 2) {
      fieldErrors.fullName = ['Full name must be at least 2 characters.'];
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fieldErrors.email = ['Invalid email address.'];
    }
    if (!isStrongPassword(password)) {
      fieldErrors.password = ['Password does not meet security requirements.'];
    }
    if (password !== confirmPassword) {
      fieldErrors.confirmPassword = ['Passwords do not match.'];
    }

    if (Object.keys(fieldErrors).length > 0) {
      return problem(400, 'VALIDATION_FAILED', 'Validation failed.', { errors: fieldErrors });
    }

    if (accounts.some((a) => a.email.toLowerCase() === email)) {
      return problem(409, 'EMAIL_ALREADY_REGISTERED', 'Email is already registered.');
    }

    const newAccount: MockAccount = {
      id: `77777777-7777-4777-8777-${String(accounts.length + 1).padStart(12, '0')}`,
      fullName,
      email,
      password,
      role: 'Student',
      avatarKey: 'omar',
      isFirstLogin: true,
      emailVerified: env.skipEmailVerification,
      isActive: true,
      totalPoints: 0,
      streak: { current: 1, longest: 1 },
    };
    accounts.push(newAccount);

    return HttpResponse.json({ message: 'Verification email sent.' }, { status: 201 });
  }),

  http.post('*/api/v1/auth/resend-verification', async ({ request }) => {
    const body = (await request.json()) as { email?: string };
    const email = (body.email || '').trim().toLowerCase();
    if (email === 'ratelimit@codebac.eg') {
      return problem(429, 'RATE_LIMITED', 'Please wait before requesting another link.', {
        headers: { 'Retry-After': '30' },
      });
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('*/api/v1/auth/verify-email', async ({ request }) => {
    const body = (await request.json()) as { token?: string };
    const token = (body.token || '').trim();
    if (!token || token === 'expired' || token === 'invalid') {
      return problem(400, 'INVALID_OR_EXPIRED_TOKEN', 'Verification link is invalid or expired.');
    }
    const target = accounts.find((a) => a.email === 'unverified@codebac.eg');
    if (target) {
      target.emailVerified = true;
    }
    return HttpResponse.json({ verified: true }, { status: 200 });
  }),

  http.post('*/api/v1/auth/forgot-password', async () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('*/api/v1/auth/reset-password', async ({ request }) => {
    const body = (await request.json()) as {
      token?: string;
      password?: string;
      confirmPassword?: string;
    };
    if (!body.token || body.token === 'expired' || body.token === 'invalid') {
      return problem(400, 'INVALID_OR_EXPIRED_TOKEN', 'Reset token is invalid or expired.');
    }
    if (!isStrongPassword(body.password || '') || body.password !== body.confirmPassword) {
      return problem(400, 'VALIDATION_FAILED', 'Validation failed.');
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('*/api/v1/auth/refresh', async () => {
    if (!activeSessionAccountId) {
      return problem(401, 'INVALID_CREDENTIALS', 'No active refresh session.');
    }
    const account = accounts.find((a) => a.id === activeSessionAccountId);
    if (!account) {
      return problem(401, 'INVALID_CREDENTIALS', 'No active refresh session.');
    }
    return HttpResponse.json(
      {
        accessToken: makeToken(account.id),
        expiresIn: 1800,
        user: toUserSummary(account),
        streak: account.streak,
        isFirstLogin: account.isFirstLogin,
      } satisfies LoginResponse,
      { status: 200 },
    );
  }),

  http.post('*/api/v1/auth/logout', async () => {
    activeSessionAccountId = null;
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('*/api/v1/users/me', async ({ request }) => {
    const account = getAccountFromAuthHeader(request);
    if (!account) {
      return problem(401, 'INVALID_CREDENTIALS', 'Not authenticated.');
    }
    return HttpResponse.json(toUserSummary(account), { status: 200 });
  }),

  http.get('*/api/v1/health', async () => {
    await delay(3200);
    return HttpResponse.json({ status: 'ok' }, { status: 200 });
  }),
];
