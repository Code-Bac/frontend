function toValidDate(value: string | number | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Formats calendar dates using Latin/Western numerals (0-9) even in Arabic locales.
 */
export function formatDate(value: string | number | Date, locale?: string): string {
  const date = toValidDate(value);
  if (!date) return '';
  const tag = locale?.startsWith('ar') ? 'ar-EG-u-nu-latn' : 'en-GB-u-nu-latn';
  return new Intl.DateTimeFormat(tag, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    numberingSystem: 'latn',
  }).format(date);
}

/**
 * Formats clock time using Latin/Western numerals (0-9) even in Arabic locales.
 */
export function formatTime(value: string | number | Date, locale?: string): string {
  const date = toValidDate(value);
  if (!date) return '';
  const tag = locale?.startsWith('ar') ? 'ar-EG-u-nu-latn' : 'en-GB-u-nu-latn';
  return new Intl.DateTimeFormat(tag, {
    hour: '2-digit',
    minute: '2-digit',
    numberingSystem: 'latn',
  }).format(date);
}

/**
 * Formats calendar date + time using Latin/Western numerals (0-9).
 */
export function formatDateTime(value: string | number | Date, locale?: string): string {
  const d = formatDate(value, locale);
  const tm = formatTime(value, locale);
  if (!d) return '';
  return tm ? `${d} · ${tm}` : d;
}

export function formatClockSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

const ALLOWED_YT_HOSTS = new Set([
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
  'youtube-nocookie.com',
  'youtu.be',
]);

/**
 * Validates YouTube URLs against an explicit host allowlist and normalizes to
 * a privacy-enhanced https://www.youtube-nocookie.com/embed/{id} URL.
 */
export function getSafeYoutubeEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' || !ALLOWED_YT_HOSTS.has(parsed.hostname)) {
      return null;
    }
    let videoId = '';
    if (parsed.hostname === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0] || '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.slice('/embed/'.length).split('/')[0] || '';
    } else if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v') || '';
    }
    if (!/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) {
      return null;
    }
    return `https://www.youtube-nocookie.com/embed/${videoId}`;
  } catch {
    return null;
  }
}
