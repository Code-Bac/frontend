export type UserRole = 'Student' | 'Admin' | 'Parent' | 'Reviewer';

export type GenderOption = 'Male' | 'Female' | null;

export interface UserSummary {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  gender?: GenderOption;
  avatarKey?: string;
  leaderboardOptIn?: boolean;
  totalPoints?: number;
  isFirstLogin?: boolean;
  governorateId?: string;
  cityId?: string;
  schoolName?: string;
  grade?: string;
  studyType?: 'General' | 'Azhar';
}

export interface StreakSummary {
  current: number;
  longest: number;
}

export interface LoginResponse {
  accessToken: string;
  expiresIn: number;
  user: UserSummary;
  streak: StreakSummary;
  isFirstLogin?: boolean;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status: number;
  code?: string;
  detail?: string;
  errors?: Record<string, string[]>;
  correlationId?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export class ApiError extends Error {
  status: number;
  code: string;
  detail?: string;
  errors?: Record<string, string[]>;
  retryAfterSeconds?: number;
  correlationId?: string;

  constructor(params: {
    status: number;
    code?: string;
    detail?: string;
    errors?: Record<string, string[]>;
    retryAfterSeconds?: number;
    correlationId?: string;
  }) {
    super(params.detail || params.code || 'API Error');
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code || 'UNKNOWN_ERROR';
    this.detail = params.detail;
    this.errors = params.errors;
    this.retryAfterSeconds = params.retryAfterSeconds;
    this.correlationId = params.correlationId;
  }
}
