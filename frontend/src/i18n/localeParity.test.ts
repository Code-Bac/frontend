import { describe, expect, it } from 'vitest';
import i18n from './index';
import arAdmin from './locales/ar/admin.json';
import arCommon from './locales/ar/common.json';
import arErrors from './locales/ar/errors.json';
import arLanding from './locales/ar/landing.json';
import arParent from './locales/ar/parent.json';
import arReviewer from './locales/ar/reviewer.json';
import enAdmin from './locales/en/admin.json';
import enCommon from './locales/en/common.json';
import enErrors from './locales/en/errors.json';
import enLanding from './locales/en/landing.json';
import enParent from './locales/en/parent.json';
import enReviewer from './locales/en/reviewer.json';

function flatten(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) {
      out[`${key}.__length`] = String(v.length);
      v.forEach((item, idx) => {
        if (item && typeof item === 'object') {
          Object.assign(out, flatten(item as Record<string, unknown>, `${key}[${idx}]`));
        } else {
          out[`${key}[${idx}]`] = String(item);
        }
      });
    } else if (v && typeof v === 'object') {
      Object.assign(out, flatten(v as Record<string, unknown>, key));
    } else {
      out[key] = String(v);
    }
  }
  return out;
}

function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\{\{\s*[\w.]+\s*\}\}/g) ?? [];
  return [...new Set(matches.map((m) => m.replace(/\s+/g, '')))].sort();
}

describe('Portal locale parity & Egyptian Arabic guardrails', () => {
  const strictPairs: Array<[string, Record<string, unknown>, Record<string, unknown>]> = [
    ['admin', enAdmin, arAdmin],
    ['reviewer', enReviewer, arReviewer],
    ['parent', enParent, arParent],
    ['errors', enErrors, arErrors],
    ['landing', enLanding, arLanding],
  ];

  for (const [ns, enObj, arObj] of strictPairs) {
    it(`${ns} has exact EN/AR key and placeholder parity`, () => {
      const enFlat = flatten(enObj);
      const arFlat = flatten(arObj);
      expect(Object.keys(arFlat).sort()).toEqual(Object.keys(enFlat).sort());
      for (const key of Object.keys(enFlat)) {
        expect(
          extractPlaceholders(arFlat[key] ?? ''),
          `placeholder mismatch at ${ns}.${key}`,
        ).toEqual(extractPlaceholders(enFlat[key] ?? ''));
      }
    });
  }

  it('common has EN/AR parity outside language-specific plural suffixes', () => {
    const enFlat = flatten(enCommon);
    const arFlat = flatten(arCommon);
    const nonPluralEn = Object.keys(enFlat)
      .filter((k) => !k.startsWith('plurals.'))
      .sort();
    const nonPluralAr = Object.keys(arFlat)
      .filter((k) => !k.startsWith('plurals.'))
      .sort();
    expect(nonPluralAr).toEqual(nonPluralEn);
    for (const key of nonPluralEn) {
      expect(
        extractPlaceholders(arFlat[key] ?? ''),
        `placeholder mismatch at common.${key}`,
      ).toEqual(extractPlaceholders(enFlat[key] ?? ''));
    }
  });

  it('portal Arabic locales exclude banned stiff-MSA phrasing and dev leftover keys', () => {
    const portalAr = {
      ...flatten(arAdmin, 'admin'),
      ...flatten(arReviewer, 'reviewer'),
      ...flatten(arParent, 'parent'),
    };
    expect(portalAr['admin.shell.phase3Notice']).toBeUndefined();
    const bannedPatterns = [
      /(?<![\p{L}\p{M}])لا يوجد(?![\p{L}\p{M}])/u,
      /(?<![\p{L}\p{M}])لا توجد(?![\p{L}\p{M}])/u,
      /(?<![\p{L}\p{M}])يُستخدم(?![\p{L}\p{M}])/u,
      /(?<![\p{L}\p{M}])لم يتم(?![\p{L}\p{M}])/u,
      /(?<![\p{L}\p{M}])يرجى(?![\p{L}\p{M}])/u,
    ];
    for (const [key, val] of Object.entries(portalAr)) {
      for (const pattern of bannedPatterns) {
        expect(val, `stiff MSA pattern ${pattern} found in ${key}`).not.toMatch(pattern);
      }
    }
  });

  it('returns empty strings in Arabic without falling back to English', async () => {
    const prevLang = i18n.language;
    await i18n.changeLanguage('ar');
    try {
      expect(i18n.t('landing:learningPlan')).toBe('');
      expect(i18n.t('landing:tracksBadge')).toBe('');
      expect(i18n.t('landing:sandboxBadge')).toBe('');
      expect(i18n.t('landing:fcBadge')).toBe('');
      expect(i18n.t('landing:heroTitleLine2')).toBe('');
      expect(i18n.t('common:language.toggleLabel')).toBe('');
    } finally {
      await i18n.changeLanguage(prevLang);
    }
  });
});
