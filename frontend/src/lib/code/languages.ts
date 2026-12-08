import { python } from '@codemirror/lang-python';
import type { Extension } from '@codemirror/state';

export type SupportedCodeLanguage = 'python';

const LANGUAGE_EXTENSION_MAP: Record<string, () => Extension> = {
  python: () => python(),
};

export function getLanguageExtension(language?: string | null): Extension {
  const normalized = (language ?? 'python').trim().toLowerCase();
  const factory = LANGUAGE_EXTENSION_MAP[normalized] ?? LANGUAGE_EXTENSION_MAP.python;
  return factory ? factory() : python();
}

export function getLanguageLabel(language?: string | null): string {
  const normalized = (language ?? 'python').trim().toLowerCase();
  if (normalized === 'python') return 'Python 3';
  return language || 'Python 3';
}
