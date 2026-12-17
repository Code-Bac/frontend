import { describe, expect, it } from 'vitest';
import {
  appendFencedCodeBlock,
  extractFirstCodeSnippet,
  extractPlainExcerpt,
  formatRelativeTime,
} from './communityUtils';

describe('communityUtils', () => {
  it('extracts first fenced code snippet with language and clips long blocks', () => {
    const md = 'Intro text\n\n```python\nline1\nline2\nline3\nline4\nline5\nline6\nline7\n```';
    const snippet = extractFirstCodeSnippet(md);
    expect(snippet).toEqual({
      language: 'python',
      code: 'line1\nline2\nline3\nline4\nline5\nline6\n...',
    });
    expect(extractFirstCodeSnippet('Plain text only')).toBeNull();
  });

  it('extracts plain excerpt without corrupting snake_case identifiers', () => {
    const md =
      'Use `student_count` and my_helper_fn with _emphasis_ and **bold** text.\n```py\nx=1\n```';
    expect(extractPlainExcerpt(md)).toBe(
      'Use student_count and my_helper_fn with emphasis and bold text.',
    );
  });

  it('appends fenced code blocks cleanly', () => {
    expect(appendFencedCodeBlock('Question details', 'sql', 'SELECT * FROM students;')).toBe(
      'Question details\n\n```sql\nSELECT * FROM students;\n```',
    );
    expect(appendFencedCodeBlock('Details', 'python', '   ')).toBe('Details');
  });

  it('formats relative timestamps in English and Arabic', () => {
    const now = Date.now();
    const tenMinAgo = new Date(now - 10 * 60 * 1000).toISOString();
    const twoHoursAgo = new Date(now - 2 * 60 * 60 * 1000).toISOString();
    expect(formatRelativeTime(tenMinAgo, 'en')).toBe('10m ago');
    expect(formatRelativeTime(twoHoursAgo, 'ar')).toBe('منذ 2 س');
  });
});
