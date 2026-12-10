const ARABIC_CHAR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

const COMMON_PASSWORDS = new Set([
  'password',
  'password1',
  'password123',
  '12345678',
  '123456789',
  '1234567890',
  'qwerty123',
  'qwertyuiop',
  'admin123',
  'admin@123',
  'welcome123',
  'letmein123',
  'pass@word1',
  'p@ssw0rd',
  'codebac123',
  'codebac@123',
  'abcd1234!',
]);

export interface PasswordChecks {
  minLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  noArabic: boolean;
  notCommon: boolean;
}

export function evaluatePassword(value: string): PasswordChecks {
  const hasValue = value.length > 0;
  const normalized = value.trim();
  return {
    minLength: value.length >= 8,
    hasUpper: /[A-Z]/.test(value),
    hasLower: /[a-z]/.test(value),
    hasNumber: /[0-9]/.test(value),
    hasSpecial: /[^A-Za-z0-9\s]/.test(value),
    noArabic: hasValue && !ARABIC_CHAR_RE.test(value),
    notCommon:
      normalized.length > 0 &&
      !COMMON_PASSWORDS.has(normalized.toLowerCase()) &&
      !COMMON_PASSWORDS.has(normalized),
  };
}

export function isStrongPassword(value: string): boolean {
  const c = evaluatePassword(value);
  return (
    c.minLength &&
    c.hasUpper &&
    c.hasLower &&
    c.hasNumber &&
    c.hasSpecial &&
    c.noArabic &&
    c.notCommon
  );
}
