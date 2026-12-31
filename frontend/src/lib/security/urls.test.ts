import { describe, expect, it } from 'vitest';
import { escapeCsvCell } from './csv';
import { getSafeExternalUrl, getSafeInternalPath } from './urls';

describe('getSafeExternalUrl', () => {
  it('allows https URLs and normalizes them', () => {
    expect(getSafeExternalUrl('https://docs.python.org/3/tutorial/')).toBe(
      'https://docs.python.org/3/tutorial/',
    );
    expect(getSafeExternalUrl('  https://example.com/file.pdf?dl=1  ')).toBe(
      'https://example.com/file.pdf?dl=1',
    );
  });

  it('allows single-slash app-relative paths without traversal', () => {
    expect(getSafeExternalUrl('/assets/guide.pdf')).toBe('/assets/guide.pdf');
    expect(getSafeExternalUrl('/app/lessons/py-1?tab=notes')).toBe('/app/lessons/py-1?tab=notes');
  });

  it('rejects dangerous protocols, obfuscated schemes, credentials, and protocol-relative URLs', () => {
    expect(getSafeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(getSafeExternalUrl('JaVaScRiPt:alert(1)')).toBeNull();
    expect(getSafeExternalUrl('  javascript:void(0)  ')).toBeNull();
    expect(getSafeExternalUrl('\u0001javascript:alert(1)')).toBeNull();
    expect(getSafeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(getSafeExternalUrl('vbscript:msgbox(1)')).toBeNull();
    expect(getSafeExternalUrl('blob:https://example.com/abc')).toBeNull();
    expect(getSafeExternalUrl('file:///etc/passwd')).toBeNull();
    expect(getSafeExternalUrl('//evil.com/phish')).toBeNull();
    expect(getSafeExternalUrl('/\\evil.com/phish')).toBeNull();
    expect(getSafeExternalUrl('/assets/../../secret')).toBeNull();
    expect(getSafeExternalUrl('/assets/%2e%2e/secret')).toBeNull();
    expect(getSafeExternalUrl('https://user:pass@example.com/file.pdf')).toBeNull();
    expect(getSafeExternalUrl('http://remote-site.com/file.pdf')).toBeNull();
  });

  it('allows http://localhost only when allowDevHttp is true', () => {
    expect(getSafeExternalUrl('http://localhost:5173/file.pdf', { allowDevHttp: true })).toBe(
      'http://localhost:5173/file.pdf',
    );
    expect(getSafeExternalUrl('http://127.0.0.1:8000/file.pdf', { allowDevHttp: true })).toBe(
      'http://127.0.0.1:8000/file.pdf',
    );
    expect(getSafeExternalUrl('http://localhost:5173/file.pdf', { allowDevHttp: false })).toBeNull();
    expect(getSafeExternalUrl('http://evil.com/file.pdf', { allowDevHttp: true })).toBeNull();
  });

  it('supports optional safe hash fragments when allowHashOnly is true', () => {
    expect(getSafeExternalUrl('#section-2', { allowHashOnly: true })).toBe('#section-2');
    expect(getSafeExternalUrl('#section-2', { allowHashOnly: false })).toBeNull();
    expect(getSafeExternalUrl('#bad<script>', { allowHashOnly: true })).toBeNull();
  });
});

describe('getSafeInternalPath', () => {
  it('allows portal-prefixed internal paths with query and hash', () => {
    expect(getSafeInternalPath('/app/lessons/py-1?tab=quiz#q2')).toBe(
      '/app/lessons/py-1?tab=quiz#q2',
    );
    expect(getSafeInternalPath('/admin/audit-log')).toBe('/admin/audit-log');
    expect(getSafeInternalPath('/parent/reports')).toBe('/parent/reports');
    expect(getSafeInternalPath('/reviewer/queue/rev-42')).toBe('/reviewer/queue/rev-42');
    expect(getSafeInternalPath('/app')).toBe('/app');
  });

  it('rejects external URLs, open redirects, path traversal, and non-portal routes', () => {
    expect(getSafeInternalPath('https://evil.com/app')).toBeNull();
    expect(getSafeInternalPath('//evil.com/app')).toBeNull();
    expect(getSafeInternalPath('/\\evil.com/app')).toBeNull();
    expect(getSafeInternalPath('javascript:alert(1)')).toBeNull();
    expect(getSafeInternalPath('/app/../login')).toBeNull();
    expect(getSafeInternalPath('/app/%2e%2e/login')).toBeNull();
    expect(getSafeInternalPath('/app-evil/phish')).toBeNull();
    expect(getSafeInternalPath('/login')).toBeNull();
    expect(getSafeInternalPath('')).toBeNull();
    expect(getSafeInternalPath(null)).toBeNull();
  });
});

describe('escapeCsvCell', () => {
  it('neutralizes spreadsheet formula prefixes including leading whitespace, tabs, pipes, and percent', () => {
    expect(escapeCsvCell('=CMD("calc")')).toBe(`"'=CMD(""calc"")"`);
    expect(escapeCsvCell('   +SUM(A1:A2)')).toBe(`"'   +SUM(A1:A2)"`);
    expect(escapeCsvCell('\t-2+3')).toBe(`"'\t-2+3"`);
    expect(escapeCsvCell('@HYPERLINK("https://evil.com")')).toBe(
      `"'@HYPERLINK(""https://evil.com"")"`,
    );
    expect(escapeCsvCell('|calc')).toBe(`"'|calc"`);
    expect(escapeCsvCell('%20=1')).toBe(`"'%20=1"`);
  });

  it('flattens embedded newlines to prevent split-row formula injection', () => {
    expect(escapeCsvCell('safe\n=CMD("calc")')).toBe(`"safe =CMD(""calc"")"`);
    expect(escapeCsvCell('line1\r\nline2')).toBe('"line1 line2"');
  });

  it('preserves normal audit strings cleanly', () => {
    expect(escapeCsvCell('Updated lesson "Loops"')).toBe('"Updated lesson ""Loops"""');
  });
});

