import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from '../../lib/utils/cn';

export interface TooltipProps {
  content: ReactNode;
  children: ReactElement<Record<string, unknown>>;
  side?: 'top' | 'bottom';
  className?: string;
}

export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  const tooltipId = useId();
  const [open, setOpen] = useState(false);

  const existingDescribedBy =
    typeof children.props['aria-describedby'] === 'string'
      ? children.props['aria-describedby']
      : undefined;

  const describedBy = open
    ? [existingDescribedBy, tooltipId].filter(Boolean).join(' ')
    : existingDescribedBy;

  const triggerProps: Record<string, unknown> = {
    'aria-describedby': describedBy,
    onMouseEnter: (e: MouseEvent) => {
      setOpen(true);
      if (typeof children.props.onMouseEnter === 'function') children.props.onMouseEnter(e);
    },
    onMouseLeave: (e: MouseEvent) => {
      setOpen(false);
      if (typeof children.props.onMouseLeave === 'function') children.props.onMouseLeave(e);
    },
    onFocus: (e: FocusEvent) => {
      setOpen(true);
      if (typeof children.props.onFocus === 'function') children.props.onFocus(e);
    },
    onBlur: (e: FocusEvent) => {
      setOpen(false);
      if (typeof children.props.onBlur === 'function') children.props.onBlur(e);
    },
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
      if (typeof children.props.onKeyDown === 'function') children.props.onKeyDown(e);
    },
  };

  return (
    <span className={cn('relative inline-flex', className)}>
      {isValidElement(children) ? cloneElement(children, triggerProps) : children}
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          className={cn(
            'absolute start-1/2 z-50 -translate-x-1/2 rtl:translate-x-1/2 whitespace-nowrap rounded-full',
            'bg-[var(--bezel)] text-[var(--text-on-bezel)] border border-[var(--bezel-border)]',
            'px-3 py-1.5 text-xs font-semibold shadow-lifted animate-pop',
            side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}

export interface GlossaryTermPopoverProps {
  term: string;
  termEn: string;
  termAr: string;
  definitionEn: string;
  definitionAr: string;
}

export function GlossaryTermPopover({
  term,
  termEn,
  termAr,
  definitionEn,
  definitionAr,
}: GlossaryTermPopoverProps) {
  const [open, setOpen] = useState(false);
  const popId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e: globalThis.MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <span ref={wrapperRef} className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={popId}
        onClick={() => setOpen((p) => !p)}
        className="border-b-2 border-dotted border-[var(--brand-teal)] font-semibold text-[var(--text)] hover:text-[var(--brand-teal)] cursor-pointer"
      >
        {term}
      </button>

      {open && (
        <span
          id={popId}
          role="region"
          aria-label={termEn}
          className="absolute start-0 top-full z-40 mt-2 block w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-start shadow-bezel animate-pop"
        >
          <span className="mb-2 flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-[var(--brand-teal)]" dir="ltr">
              {termEn}
            </span>
            <span className="text-xs font-bold text-[var(--text)]" dir="rtl">
              {termAr}
            </span>
          </span>
          <span
            className="mb-1.5 block text-xs text-[var(--text-secondary)] leading-relaxed"
            dir="ltr"
          >
            {definitionEn}
          </span>
          <span className="block text-xs text-[var(--text-secondary)] leading-relaxed" dir="rtl">
            {definitionAr}
          </span>
        </span>
      )}
    </span>
  );
}
