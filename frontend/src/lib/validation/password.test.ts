import { describe, expect, it } from 'vitest';
import { evaluatePassword, isStrongPassword } from './password';

describe('password validation rules', () => {
  it('accepts strong password with all character classes and no Arabic', () => {
    expect(isStrongPassword('BacStudent@2026')).toBe(true);
    const checks = evaluatePassword('BacStudent@2026');
    expect(Object.values(checks).every(Boolean)).toBe(true);
  });

  it('rejects passwords shorter than 8 characters', () => {
    expect(isStrongPassword('Ab1!xyz')).toBe(false);
    expect(evaluatePassword('Ab1!xyz').minLength).toBe(false);
  });

  it('requires uppercase, lowercase, digit, and special char', () => {
    expect(evaluatePassword('alllower1!').hasUpper).toBe(false);
    expect(evaluatePassword('ALLUPPER1!').hasLower).toBe(false);
    expect(evaluatePassword('NoDigits!!').hasNumber).toBe(false);
    expect(evaluatePassword('NoSpecial123').hasSpecial).toBe(false);
  });

  it('rejects Arabic characters inside passwords', () => {
    expect(evaluatePassword('Pass123!م').noArabic).toBe(false);
    expect(isStrongPassword('Pass123!م')).toBe(false);
  });

  it('returns false for all rules when password is empty', () => {
    const emptyChecks = evaluatePassword('');
    expect(Object.values(emptyChecks).every((passed) => passed === false)).toBe(true);
    expect(isStrongPassword('')).toBe(false);
  });

  it('rejects common passwords even if complexity passes', () => {
    expect(evaluatePassword('Abcd1234!').notCommon).toBe(false);
    expect(isStrongPassword('Abcd1234!')).toBe(false);
  });
});
