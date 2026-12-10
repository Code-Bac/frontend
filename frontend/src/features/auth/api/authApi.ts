import { apiRequest } from '../../../lib/api/client';
import type { LoginResponse } from '../../../lib/api/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterStudentPayload {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterParentPayload extends RegisterStudentPayload {
  linkingCode: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
  confirmPassword: string;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    }),

  registerStudent: (payload: RegisterStudentPayload) =>
    apiRequest<{ message: string }>('/auth/register/student', {
      method: 'POST',
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    }),

  registerParent: (payload: RegisterParentPayload) =>
    apiRequest<{ message: string }>('/auth/register/parent', {
      method: 'POST',
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    }),

  resendVerification: (email: string) =>
    apiRequest<void>('/auth/resend-verification', {
      method: 'POST',
      body: { email },
      skipAuth: true,
      skipRefresh: true,
    }),

  verifyEmail: (token: string) =>
    apiRequest<{ verified: boolean }>('/auth/verify-email', {
      method: 'POST',
      body: { token },
      skipAuth: true,
      skipRefresh: true,
    }),

  forgotPassword: (email: string) =>
    apiRequest<void>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      skipAuth: true,
      skipRefresh: true,
    }),

  resetPassword: (payload: ResetPasswordPayload) =>
    apiRequest<void>('/auth/reset-password', {
      method: 'POST',
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    }),
};
