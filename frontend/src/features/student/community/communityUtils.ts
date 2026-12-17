import { formatDate } from '../../../lib/utils/format';
import type { CommunityCodeSnippet } from '../types';

const FENCED_CODE_RE = /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/;

export function extractFirstCodeSnippet(markdown: string): CommunityCodeSnippet | null {
  const match = markdown.match(FENCED_CODE_RE);
  if (!match) return null;
  const language = (match[1] || 'code').trim().toLowerCase() || 'code';
  const rawCode = (match[2] || '').trimEnd();
  if (!rawCode) return null;
  const lines = rawCode.split(/\r?\n/);
  const clipped = lines.length > 6 ? `${lines.slice(0, 6).join('\n')}\n...` : rawCode;
  return { language, code: clipped };
}

export function extractPlainExcerpt(markdown: string, maxLength = 200): string {
  const withoutBlocks = markdown.replace(/```[\s\S]*?```/g, ' ');
  const cleaned = withoutBlocks
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*#>~]+/g, '')
    .replace(/(^|\s)_([^_\s][^_]*?)_(?=\s|[.,!?;:]|$)/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`;
}

export function formatRelativeTime(isoDate: string, locale: string): string {
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return formatDate(isoDate, locale);

  const diffSeconds = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  const isAr = locale.startsWith('ar');

  if (diffSeconds < 60) {
    return isAr ? 'لسه دلوقتي' : 'Just now';
  }
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return isAr ? `منذ ${diffMinutes} د` : `${diffMinutes}m ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return isAr ? `منذ ${diffHours} س` : `${diffHours}h ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) {
    return isAr ? 'إمبارح' : 'Yesterday';
  }
  if (diffDays < 7) {
    return isAr ? `منذ ${diffDays} أيام` : `${diffDays}d ago`;
  }
  return formatDate(isoDate, locale);
}

function savedStorageKey(userId: string): string {
  return `codebac.community.saved.${userId}`;
}

export function readSavedPostIds(userId: string): string[] {
  try {
    const raw = window.localStorage.getItem(savedStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && id.length > 0);
  } catch {
    return [];
  }
}

export function writeSavedPostIds(userId: string, ids: string[]): void {
  try {
    window.localStorage.setItem(savedStorageKey(userId), JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

export const CODE_LANGUAGES = [
  { id: 'python', label: 'Python' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'sql', label: 'SQL' },
] as const;

export type CodeLanguageId = (typeof CODE_LANGUAGES)[number]['id'];

export function appendFencedCodeBlock(existing: string, language: string, code: string): string {
  const trimmedCode = code.trim();
  if (!trimmedCode) return existing;
  const block = `\`\`\`${language}\n${trimmedCode}\n\`\`\``;
  const trimmedBase = existing.trimEnd();
  return trimmedBase ? `${trimmedBase}\n\n${block}` : block;
}
