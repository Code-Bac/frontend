import { useEffect, useRef } from 'react';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, placeholder as cmPlaceholder } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import { useTranslation } from 'react-i18next';
import { getLanguageExtension } from '../../lib/code/languages';
import { cn } from '../../lib/utils/cn';

const codebacHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--lavender-card)', fontWeight: '700' },
  { tag: [tags.name, tags.variableName], color: 'var(--text-on-bezel)' },
  {
    tag: [tags.function(tags.variableName), tags.definition(tags.variableName)],
    color: 'var(--ice-halo)',
  },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--butter-pill)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--butter-pill)' },
  { tag: tags.comment, color: 'var(--text-muted-on-bezel)', fontStyle: 'italic' },
  { tag: tags.operator, color: 'var(--ice-halo)' },
]);

export interface CodeEditorProps {
  value: string;
  onChange?: (next: string) => void;
  language?: string | null;
  readOnly?: boolean;
  minHeight?: string;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function CodeEditor({
  value,
  onChange,
  language = 'python',
  readOnly = false,
  minHeight = '220px',
  placeholder,
  ariaLabel,
  className,
}: CodeEditorProps) {
  const { t } = useTranslation('common');
  const effectiveAriaLabel = ariaLabel ?? t('actions.runCode');
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);

  const languageComp = useRef(new Compartment());
  const readOnlyComp = useRef(new Compartment());
  const ariaComp = useRef(new Compartment());
  const placeholderComp = useRef(new Compartment());
  const themeComp = useRef(new Compartment());

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const buildTheme = (height: string) =>
    EditorView.theme(
      {
        '&': {
          backgroundColor: 'var(--bezel-console)',
          color: 'var(--text-on-bezel)',
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: '13px',
          borderRadius: '16px',
          border: '1px solid var(--bezel-border)',
          minHeight: height,
        },
        '.cm-scroller': {
          minHeight: height,
          overflow: 'auto',
        },
        '.cm-content': {
          paddingBlock: '12px',
          paddingInline: '8px',
          caretColor: 'var(--ice-halo)',
          lineHeight: '1.6',
        },
        '.cm-gutters': {
          backgroundColor: 'var(--bezel)',
          color: 'var(--text-muted-on-bezel)',
          borderInlineEnd: '1px solid var(--bezel-border)',
          borderStartStartRadius: '16px',
          borderEndStartRadius: '16px',
          paddingInline: '4px',
        },
        '.cm-activeLineGutter': {
          backgroundColor: 'var(--surface-teal)',
          color: 'var(--ice-halo)',
        },
        '.cm-activeLine': {
          backgroundColor: 'rgba(255, 255, 255, 0.04)',
        },
        '.cm-selectionBackground, ::selection': {
          backgroundColor: 'var(--surface-teal)',
        },
        '&.cm-focused': {
          outline: '2px solid var(--ice-halo)',
          outlineOffset: '1px',
        },
      },
      { dark: true },
    );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        history(),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
        syntaxHighlighting(codebacHighlightStyle),
        themeComp.current.of(buildTheme(minHeight)),
        languageComp.current.of(getLanguageExtension(language)),
        readOnlyComp.current.of([
          EditorState.readOnly.of(readOnly),
          EditorView.editable.of(!readOnly),
        ]),
        ariaComp.current.of(EditorView.contentAttributes.of({ 'aria-label': effectiveAriaLabel })),
        placeholderComp.current.of(placeholder ? cmPlaceholder(placeholder) : []),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current?.(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: host });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Initial EditorView mount only; dynamic options are reconfigured via Compartments below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: [
        languageComp.current.reconfigure(getLanguageExtension(language)),
        readOnlyComp.current.reconfigure([
          EditorState.readOnly.of(readOnly),
          EditorView.editable.of(!readOnly),
        ]),
        ariaComp.current.reconfigure(
          EditorView.contentAttributes.of({ 'aria-label': effectiveAriaLabel }),
        ),
        placeholderComp.current.reconfigure(placeholder ? cmPlaceholder(placeholder) : []),
        themeComp.current.reconfigure(buildTheme(minHeight)),
      ],
    });
  }, [language, readOnly, effectiveAriaLabel, placeholder, minHeight]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== value) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div dir="ltr" className={cn('code-scroll text-start rounded-2xl overflow-hidden', className)}>
      <div ref={hostRef} className="w-full" />
    </div>
  );
}
