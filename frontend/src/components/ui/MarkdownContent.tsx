import {
  cloneElement,
  Fragment,
  isValidElement,
  memo,
  useMemo,
  type ReactElement,
  type ReactNode,
} from 'react';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getSafeExternalUrl } from '../../lib/security/urls';
import { cn } from '../../lib/utils/cn';
import { GlossaryTermPopover } from './Tooltip';

export interface GlossaryMatchTerm {
  id: string;
  termEn: string;
  termAr: string;
  definitionEn: string;
  definitionAr: string;
}

interface CompiledGlossaryMatcher {
  regex: RegExp;
  lookup: Map<string, GlossaryMatchTerm>;
}

const REMARK_PLUGINS = [remarkGfm];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function compileGlossaryMatcher(terms: GlossaryMatchTerm[]): CompiledGlossaryMatcher | null {
  if (!terms.length) return null;

  const lookup = new Map<string, GlossaryMatchTerm>();
  const candidates: string[] = [];

  for (const term of terms) {
    const en = term.termEn.trim();
    const ar = term.termAr.trim();
    if (en.length > 1) {
      const key = en.toLowerCase();
      if (!lookup.has(key)) {
        lookup.set(key, term);
        candidates.push(en);
      }
    }
    if (ar.length > 1) {
      const key = ar.toLowerCase();
      if (!lookup.has(key)) {
        lookup.set(key, term);
        candidates.push(ar);
      }
    }
  }

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => b.length - a.length);

  const pattern = candidates
    .map((term) => {
      const esc = escapeRegExp(term);
      const isAsciiWord = /^[A-Za-z0-9_ -]+$/.test(term);
      return isAsciiWord ? `(?<![A-Za-z0-9_])${esc}(?![A-Za-z0-9_])` : esc;
    })
    .join('|');

  return {
    regex: new RegExp(`(${pattern})`, 'gi'),
    lookup,
  };
}

function injectGlossaryTerms(text: string, matcher: CompiledGlossaryMatcher | null): ReactNode {
  if (!matcher || !text) return text;
  const parts = text.split(matcher.regex);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) => {
    const matched = matcher.lookup.get(part.toLowerCase());
    if (!matched) {
      return <Fragment key={idx}>{part}</Fragment>;
    }
    return (
      <GlossaryTermPopover
        key={`${matched.id}-${idx}`}
        term={part}
        termEn={matched.termEn}
        termAr={matched.termAr}
        definitionEn={matched.definitionEn}
        definitionAr={matched.definitionAr}
      />
    );
  });
}

function MarkdownPre({ children }: { children?: ReactNode }) {
  return (
    <pre
      dir="ltr"
      className="code-scroll text-start overflow-x-auto rounded-2xl border border-[var(--bezel-border)] bg-[var(--bezel)] p-4 font-mono text-xs sm:text-sm text-[var(--ice-halo)]"
    >
      {children}
    </pre>
  );
}

function MarkdownCode({
  className: codeClass,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  const isBlock = Boolean(codeClass);
  if (isBlock) {
    return <code dir="ltr">{children}</code>;
  }
  return (
    <code
      dir="ltr"
      className="inline-block rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[var(--text)]"
    >
      {children}
    </code>
  );
}

function MarkdownAnchor({ href, children }: { href?: string; children?: ReactNode }) {
  const safeHref = getSafeExternalUrl(href, { allowHashOnly: true });
  if (!safeHref) {
    return <span className="font-semibold text-[var(--text)]">{children}</span>;
  }
  const isHashOnly = safeHref.startsWith('#');
  return (
    <a
      href={safeHref}
      target={isHashOnly ? undefined : '_blank'}
      rel={isHashOnly ? undefined : 'noopener noreferrer'}
      className="font-bold text-[var(--brand-teal)] underline underline-offset-4 hover:opacity-80"
    >
      {children}
    </a>
  );
}

function shouldSkipGlossaryInjection(type: ReactElement['type']): boolean {
  return (
    type === 'code' ||
    type === 'pre' ||
    type === 'a' ||
    type === MarkdownCode ||
    type === MarkdownPre ||
    type === MarkdownAnchor
  );
}

function processChildren(children: ReactNode, matcher: CompiledGlossaryMatcher | null): ReactNode {
  if (!matcher) return children;
  if (typeof children === 'string') {
    return injectGlossaryTerms(children, matcher);
  }
  if (Array.isArray(children)) {
    return children.map((child, idx) => {
      if (typeof child === 'string') {
        return <Fragment key={idx}>{injectGlossaryTerms(child, matcher)}</Fragment>;
      }
      if (isValidElement(child)) {
        const el = child as ReactElement<{ children?: ReactNode }>;
        if (el.props.children !== undefined && !shouldSkipGlossaryInjection(el.type)) {
          return cloneElement(el, { key: idx }, processChildren(el.props.children, matcher));
        }
      }
      return child;
    });
  }
  if (isValidElement(children)) {
    const el = children as ReactElement<{ children?: ReactNode }>;
    if (el.props.children !== undefined && !shouldSkipGlossaryInjection(el.type)) {
      return cloneElement(el, undefined, processChildren(el.props.children, matcher));
    }
  }
  return children;
}

export interface MarkdownContentProps {
  content: string;
  glossaryTerms?: GlossaryMatchTerm[];
  className?: string;
  /**
   * Blocks external third-party Markdown images by default to prevent
   * LLM prompt-injection exfiltration beacons and student IP tracking.
   */
  allowExternalImages?: boolean;
}

const EMPTY_TERMS: GlossaryMatchTerm[] = [];

export const MarkdownContent = memo(function MarkdownContent({
  content,
  glossaryTerms = EMPTY_TERMS,
  className,
  allowExternalImages = false,
}: MarkdownContentProps) {
  const matcher = useMemo(() => compileGlossaryMatcher(glossaryTerms), [glossaryTerms]);

  const components = useMemo<Components>(
    () => ({
      h1: ({ children }) => (
        <h2 className="text-2xl font-extrabold text-[var(--text)] pt-2">{children}</h2>
      ),
      h2: ({ children }) => (
        <h3 className="text-xl font-extrabold text-[var(--text)] pt-2">{children}</h3>
      ),
      h3: ({ children }) => (
        <h4 className="text-base sm:text-lg font-extrabold text-[var(--text)] pt-1">{children}</h4>
      ),
      p: ({ children }) => <p>{processChildren(children, matcher)}</p>,
      ul: ({ children }) => <ul className="list-disc ps-6 space-y-1.5">{children}</ul>,
      ol: ({ children }) => <ol className="list-decimal ps-6 space-y-1.5">{children}</ol>,
      li: ({ children }) => <li>{processChildren(children, matcher)}</li>,
      blockquote: ({ children }) => (
        <blockquote className="border-s-4 border-[var(--brand-teal)] bg-[var(--surface-subtle)] rounded-e-2xl px-4 py-3 text-[var(--text)]">
          {processChildren(children, matcher)}
        </blockquote>
      ),
      pre: MarkdownPre,
      code: MarkdownCode,
      a: MarkdownAnchor,
      img: ({ src, alt }) => {
        const safeSrc = getSafeExternalUrl(src);
        if (!safeSrc) return null;
        const isSameOriginRelative = safeSrc.startsWith('/');
        if (!isSameOriginRelative && !allowExternalImages) {
          return alt ? <span className="text-xs text-[var(--text-muted)]">[{alt}]</span> : null;
        }
        return (
          <img
            src={safeSrc}
            alt={alt ?? ''}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="max-w-full rounded-xl border border-[var(--border-subtle)]"
          />
        );
      },
      table: ({ children }) => (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
          <table className="w-full border-collapse text-start text-xs sm:text-sm">
            {children}
          </table>
        </div>
      ),
      th: ({ children }) => (
        <th className="bg-[var(--surface-subtle)] px-3 py-2 font-bold text-[var(--text)] border-b border-[var(--border-subtle)]">
          {processChildren(children, matcher)}
        </th>
      ),
      td: ({ children }) => (
        <td className="px-3 py-2 border-b border-[var(--border-subtle)]">
          {processChildren(children, matcher)}
        </td>
      ),
    }),
    [allowExternalImages, matcher],
  );

  return (
    <div
      className={cn(
        'space-y-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed',
        className,
      )}
    >
      <Markdown remarkPlugins={REMARK_PLUGINS} skipHtml components={components}>
        {content}
      </Markdown>
    </div>
  );
});
