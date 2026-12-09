import { cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '../../lib/utils/cn';
import { GlossaryTermPopover } from './Tooltip';

export interface GlossaryMatchTerm {
  id: string;
  termEn: string;
  termAr: string;
  definitionEn: string;
  definitionAr: string;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function injectGlossaryTerms(text: string, terms: GlossaryMatchTerm[]): ReactNode {
  if (!terms.length || !text) return text;
  const candidates = terms
    .flatMap((t) => [t.termEn.trim(), t.termAr.trim()])
    .filter((s) => s.length > 1)
    .sort((a, b) => b.length - a.length);

  if (candidates.length === 0) return text;

  const pattern = candidates
    .map((term) => {
      const esc = escapeRegExp(term);
      const isAsciiWord = /^[A-Za-z0-9_ -]+$/.test(term);
      return isAsciiWord ? `(?<![A-Za-z0-9_])${esc}(?![A-Za-z0-9_])` : esc;
    })
    .join('|');

  const regex = new RegExp(`(${pattern})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, idx) => {
    const matched = terms.find(
      (t) =>
        t.termEn.toLowerCase() === part.toLowerCase() ||
        t.termAr.toLowerCase() === part.toLowerCase(),
    );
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
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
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

function processChildren(children: ReactNode, terms: GlossaryMatchTerm[]): ReactNode {
  if (!terms.length) return children;
  if (typeof children === 'string') {
    return injectGlossaryTerms(children, terms);
  }
  if (Array.isArray(children)) {
    return children.map((child, idx) => {
      if (typeof child === 'string') {
        return <Fragment key={idx}>{injectGlossaryTerms(child, terms)}</Fragment>;
      }
      if (isValidElement(child)) {
        const el = child as ReactElement<{ children?: ReactNode }>;
        if (el.props.children !== undefined && !shouldSkipGlossaryInjection(el.type)) {
          return cloneElement(el, { key: idx }, processChildren(el.props.children, terms));
        }
      }
      return child;
    });
  }
  if (isValidElement(children)) {
    const el = children as ReactElement<{ children?: ReactNode }>;
    if (el.props.children !== undefined && !shouldSkipGlossaryInjection(el.type)) {
      return cloneElement(el, undefined, processChildren(el.props.children, terms));
    }
  }
  return children;
}

export interface MarkdownContentProps {
  content: string;
  glossaryTerms?: GlossaryMatchTerm[];
  className?: string;
}

export function MarkdownContent({ content, glossaryTerms = [], className }: MarkdownContentProps) {
  return (
    <div
      className={cn(
        'space-y-4 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed',
        className,
      )}
    >
      <Markdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          h1: ({ children }) => (
            <h2 className="text-2xl font-extrabold text-[var(--text)] pt-2">{children}</h2>
          ),
          h2: ({ children }) => (
            <h3 className="text-xl font-extrabold text-[var(--text)] pt-2">{children}</h3>
          ),
          h3: ({ children }) => (
            <h4 className="text-base sm:text-lg font-extrabold text-[var(--text)] pt-1">
              {children}
            </h4>
          ),
          p: ({ children }) => <p>{processChildren(children, glossaryTerms)}</p>,
          ul: ({ children }) => <ul className="list-disc ps-6 space-y-1.5">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal ps-6 space-y-1.5">{children}</ol>,
          li: ({ children }) => <li>{processChildren(children, glossaryTerms)}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-s-4 border-[var(--brand-teal)] bg-[var(--surface-subtle)] rounded-e-2xl px-4 py-3 text-[var(--text)]">
              {processChildren(children, glossaryTerms)}
            </blockquote>
          ),
          pre: MarkdownPre,
          code: MarkdownCode,
          a: MarkdownAnchor,
          table: ({ children }) => (
            <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
              <table className="w-full border-collapse text-start text-xs sm:text-sm">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="bg-[var(--surface-subtle)] px-3 py-2 font-bold text-[var(--text)] border-b border-[var(--border-subtle)]">
              {processChildren(children, glossaryTerms)}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 border-b border-[var(--border-subtle)]">
              {processChildren(children, glossaryTerms)}
            </td>
          ),
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
