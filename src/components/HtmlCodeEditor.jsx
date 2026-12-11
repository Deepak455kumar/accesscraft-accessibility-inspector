import React, { useEffect, useRef } from 'react';
import { Compartment, EditorState } from '@codemirror/state';
import {
  EditorView,
  keymap,
  lineNumbers,
  placeholder as cmPlaceholder,
  highlightSpecialChars,
  drawSelection,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { html } from '@codemirror/lang-html';
import { HighlightStyle, syntaxHighlighting, bracketMatching } from '@codemirror/language';
import { tags } from '@lezer/highlight';

const accessCraftHighlightStyle = HighlightStyle.define([
  { tag: [tags.tagName, tags.angleBracket], color: '#ff7597' },
  { tag: [tags.attributeName, tags.propertyName], color: '#6ee7b7' },
  { tag: [tags.attributeValue, tags.string], color: '#fcd34d' },
  { tag: [tags.documentMeta, tags.meta, tags.keyword], color: '#a5b4fc' },
  { tag: [tags.comment], color: '#64748b', fontStyle: 'italic' },
  { tag: [tags.content, tags.character], color: '#f1f5f9' },
]);

function buildDarkEditorTheme(fontSizePx = 13) {
  return EditorView.theme(
    {
      '&': {
        backgroundColor: '#0e1328',
        color: '#f1f5f9',
        fontSize: `${fontSizePx}px`,
        height: '100%',
      },
      '.cm-scroller': {
        fontFamily:
          "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Consolas', 'Courier New', monospace",
        lineHeight: '1.62',
        overflow: 'auto',
      },
      '.cm-content': {
        caretColor: '#6ee7b7',
        padding: '12px 14px 16px 4px',
        minHeight: '310px',
      },
      '&.cm-focused': {
        outline: 'none',
      },
      '.cm-cursor, .cm-dropCursor': {
        borderLeftColor: '#6ee7b7',
        borderLeftWidth: '2px',
      },
      '.cm-selectionBackground, ::selection': {
        backgroundColor: 'rgba(110, 231, 183, 0.22) !important',
      },
      '.cm-gutters': {
        backgroundColor: '#0c1022',
        color: '#64748b',
        borderRight: '1px solid rgba(148, 163, 184, 0.12)',
        paddingRight: '6px',
        minWidth: '40px',
        userSelect: 'none',
      },
      '.cm-lineNumbers .cm-gutterElement': {
        padding: '0 8px 0 10px',
      },
      '.cm-activeLine': {
        backgroundColor: 'rgba(148, 163, 184, 0.07)',
      },
      '.cm-activeLineGutter': {
        backgroundColor: 'rgba(148, 163, 184, 0.1)',
        color: '#cbd5e1',
      },
      '.cm-placeholder': {
        color: '#64748b',
        fontStyle: 'italic',
      },
      '.cm-matchingBracket': {
        backgroundColor: 'rgba(110, 231, 183, 0.25)',
        outline: '1px solid rgba(110, 231, 183, 0.5)',
      },
    },
    { dark: true }
  );
}

/**
 * Accessible dark HTML editor powered by CodeMirror 6.
 * Intentionally omits indentWithTab so Tab moves focus naturally without creating a keyboard trap.
 */
export function HtmlCodeEditor({
  value,
  onChange,
  showLineNumbers = true,
  fontSizePx = 13,
  ariaLabel = 'HTML source code editor',
}) {
  const containerRef = useRef(null);
  const viewRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const lineCompartmentRef = useRef(new Compartment());
  const themeCompartmentRef = useRef(new Compartment());

  onChangeRef.current = onChange;

  useEffect(() => {
    if (!containerRef.current) return undefined;

    const lineCompartment = lineCompartmentRef.current;
    const themeCompartment = themeCompartmentRef.current;

    const startState = EditorState.create({
      doc: value || '',
      extensions: [
        lineCompartment.of(showLineNumbers ? lineNumbers() : []),
        themeCompartment.of(buildDarkEditorTheme(fontSizePx)),
        highlightSpecialChars(),
        history(),
        drawSelection(),
        bracketMatching(),
        html(),
        syntaxHighlighting(accessCraftHighlightStyle),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        cmPlaceholder(
          'Paste or type HTML markup here, upload an .html file, or click "Load Sample" above...'
        ),
        EditorView.contentAttributes.of({
          'aria-label': ariaLabel,
          'aria-multiline': 'true',
          spellcheck: 'false',
          autocapitalize: 'off',
          autocomplete: 'off',
          autocorrect: 'off',
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && typeof onChangeRef.current === 'function') {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({
      state: startState,
      parent: containerRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Initial mount only; value and settings sync via dedicated effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external value changes (Load Sample, Upload, Clear)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentText = view.state.doc.toString();
    if (value !== currentText) {
      view.dispatch({
        changes: {
          from: 0,
          to: currentText.length,
          insert: value || '',
        },
      });
    }
  }, [value]);

  // Sync line numbers setting
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: lineCompartmentRef.current.reconfigure(showLineNumbers ? lineNumbers() : []),
    });
  }, [showLineNumbers]);

  // Sync font size setting
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartmentRef.current.reconfigure(buildDarkEditorTheme(fontSizePx)),
    });
  }, [fontSizePx]);

  return <div ref={containerRef} className="cm-editor-host" data-testid="codemirror-host" />;
}
