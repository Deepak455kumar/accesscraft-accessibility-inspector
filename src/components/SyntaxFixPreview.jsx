import React, { useMemo } from 'react';

/**
 * Tokenizes an HTML suggestion string into plain-text React tokens for safe syntax coloring.
 * Security: Renders strictly as React text nodes (never innerHTML / dangerouslySetInnerHTML).
 */
function tokenizeHtmlSnippet(code) {
  if (typeof code !== 'string' || code.length === 0) return [];
  const tokens = [];
  const tagRegex = /(<!--[\s\S]*?-->|<\/?[a-zA-Z0-9:-]+(?:\s+[^<>]*?)?>)/g;
  let lastIndex = 0;
  let match;

  while ((match = tagRegex.exec(code)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: code.slice(lastIndex, match.index) });
    }

    const segment = match[0];
    if (segment.startsWith('<!--')) {
      tokens.push({ type: 'comment', value: segment });
    } else {
      // Parse opening/closing tag header + attributes
      const innerMatch = segment.match(/^(<\/?[a-zA-Z0-9:-]+)([\s\S]*?)(\/?>)$/);
      if (!innerMatch) {
        tokens.push({ type: 'tag', value: segment });
      } else {
        tokens.push({ type: 'tag', value: innerMatch[1] });
        const attrChunk = innerMatch[2];
        if (attrChunk) {
          const attrRegex = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'>]+)|(\s+|[^\s=]+)/g;
          let attrMatch;
          while ((attrMatch = attrRegex.exec(attrChunk)) !== null) {
            if (attrMatch[1]) {
              tokens.push({ type: 'attr-name', value: attrMatch[1] });
              tokens.push({ type: 'punct', value: attrMatch[2] });
              tokens.push({ type: 'attr-val', value: attrMatch[3] });
            } else {
              tokens.push({ type: 'text', value: attrMatch[0] });
            }
          }
        }
        tokens.push({ type: 'tag', value: innerMatch[3] });
      }
    }

    lastIndex = tagRegex.lastIndex;
  }

  if (lastIndex < code.length) {
    tokens.push({ type: 'text', value: code.slice(lastIndex) });
  }

  return tokens;
}

export function SyntaxFixPreview({ code }) {
  const tokens = useMemo(() => tokenizeHtmlSnippet(code), [code]);

  return (
    <pre className="fix-code-pre">
      <code className="fix-code-content">
        {tokens.map((token, idx) => (
          <span key={idx} className={`fix-tok fix-tok--${token.type}`}>
            {token.value}
          </span>
        ))}
      </code>
    </pre>
  );
}
