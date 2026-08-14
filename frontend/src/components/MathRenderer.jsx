import React from 'react';
import katex from 'katex';

/**
 * MathRenderer component for rendering markdown structure (headers, bold, lists, code)
 * alongside inline ($...$) or block ($$...$$) LaTeX equations.
 */
export const MathRenderer = ({ text, className = '', style = {} }) => {
  if (!text || typeof text !== 'string') {
    return <span className={className} style={style}>{text || ''}</span>;
  }

  // Helper to safely render KaTeX to HTML string
  const renderFormula = (formula, displayMode = false) => {
    try {
      return katex.renderToString(formula.trim(), {
        displayMode,
        throwOnError: false,
        output: 'htmlAndMathml'
      });
    } catch (err) {
      console.warn('KaTeX render error:', err);
      return formula;
    }
  };

  // Helper to render inline math and bold/italic within a string
  const renderInlineContent = (content) => {
    // Split by $$...$$ and $...$
    const mathRegex = /(\$\$[\s\S]*?\$\$|\$[^\$\n]+?\$)/g;
    const parts = content.split(mathRegex);

    return parts.map((part, pIdx) => {
      if (part.startsWith('$$') && part.endsWith('$$')) {
        const math = part.slice(2, -2);
        const html = renderFormula(math, true);
        return (
          <span 
            key={pIdx} 
            className="katex-display-wrapper"
            dangerouslySetInnerHTML={{ __html: html }} 
          />
        );
      } else if (part.startsWith('$') && part.endsWith('$')) {
        const math = part.slice(1, -1);
        const html = renderFormula(math, false);
        return (
          <span 
            key={pIdx} 
            className="katex-inline-wrapper"
            dangerouslySetInnerHTML={{ __html: html }} 
          />
        );
      } else {
        // Parse bold **text**, code `code`, italic *text*
        return renderMarkdownText(part, pIdx);
      }
    });
  };

  const renderMarkdownText = (rawText, keyPrefix) => {
    // Replace **bold**, `inline_code`, *italic*
    const tokens = rawText.split(/(\*\*[\s\S]*?\*\*|`[^`]+?`|\*[^\*]+?\*)/g);
    return tokens.map((token, tIdx) => {
      const uniqueKey = `${keyPrefix}_${tIdx}`;
      if (token.startsWith('**') && token.endsWith('**')) {
        return <strong key={uniqueKey} style={{ color: 'var(--text-primary)' }}>{token.slice(2, -2)}</strong>;
      } else if (token.startsWith('`') && token.endsWith('`')) {
        return (
          <code 
            key={uniqueKey} 
            style={{ 
              background: 'var(--surface-subtle)', 
              padding: '0.12rem 0.35rem', 
              borderRadius: '4px', 
              fontFamily: 'monospace', 
              fontSize: '0.86em',
              border: '1px solid var(--surface-border)'
            }}
          >
            {token.slice(1, -1)}
          </code>
        );
      } else if (token.startsWith('*') && token.endsWith('*')) {
        return <em key={uniqueKey}>{token.slice(1, -1)}</em>;
      }
      return <span key={uniqueKey}>{token}</span>;
    });
  };

  // Process text line by line to support headers, lists, code blocks
  const renderDocumentStructure = (rawDoc) => {
    // Check for code blocks ``` ... ```
    const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
    const segments = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(rawDoc)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ type: 'text', content: rawDoc.slice(lastIndex, match.index) });
      }
      segments.push({ type: 'code', lang: match[1], content: match[2] });
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < rawDoc.length) {
      segments.push({ type: 'text', content: rawDoc.slice(lastIndex) });
    }

    return segments.map((seg, sIdx) => {
      if (seg.type === 'code') {
        return (
          <pre 
            key={sIdx} 
            style={{ 
              background: 'var(--surface-subtle)', 
              padding: '0.75rem 1rem', 
              borderRadius: '8px', 
              border: '1px solid var(--surface-border)', 
              fontFamily: 'monospace', 
              fontSize: '0.85rem', 
              overflowX: 'auto',
              margin: '0.5rem 0'
            }}
          >
            <code>{seg.content}</code>
          </pre>
        );
      }

      // Segment is text with lines
      const lines = seg.content.split('\n');
      return (
        <div key={sIdx} className="markdown-text-block">
          {lines.map((line, lIdx) => {
            const trimmed = line.trim();
            if (!trimmed) {
              return <div key={lIdx} style={{ height: '0.4rem' }} />;
            }

            // Headers
            if (trimmed.startsWith('## ')) {
              return (
                <h3 key={lIdx} style={{ fontSize: '1.1rem', fontWeight: '700', margin: '0.75rem 0 0.35rem', color: 'var(--text-primary)' }}>
                  {renderInlineContent(trimmed.slice(3))}
                </h3>
              );
            }
            if (trimmed.startsWith('### ')) {
              return (
                <h4 key={lIdx} style={{ fontSize: '0.98rem', fontWeight: '600', margin: '0.6rem 0 0.25rem', color: 'var(--text-primary)' }}>
                  {renderInlineContent(trimmed.slice(4))}
                </h4>
              );
            }
            if (trimmed.startsWith('#### ')) {
              return (
                <h5 key={lIdx} style={{ fontSize: '0.9rem', fontWeight: '600', margin: '0.45rem 0 0.2rem', color: 'var(--text-primary)' }}>
                  {renderInlineContent(trimmed.slice(5))}
                </h5>
              );
            }

            // Bullet points
            if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
              return (
                <div key={lIdx} style={{ paddingLeft: '1rem', position: 'relative', margin: '0.2rem 0', lineHeight: '1.5' }}>
                  <span style={{ position: 'absolute', left: '0.2rem', color: 'var(--text-secondary)' }}>•</span>
                  {renderInlineContent(trimmed.slice(2))}
                </div>
              );
            }

            // Numbered items (e.g. 1. 2.)
            const numMatch = trimmed.match(/^(\d+[\.\)])\s*(.*)/);
            if (numMatch) {
              return (
                <div key={lIdx} style={{ paddingLeft: '1.3rem', position: 'relative', margin: '0.25rem 0', lineHeight: '1.5' }}>
                  <span style={{ position: 'absolute', left: 0, fontWeight: '600', color: 'var(--text-primary)', fontSize: '0.85rem' }}>{numMatch[1]}</span>
                  {renderInlineContent(numMatch[2])}
                </div>
              );
            }

            return (
              <p key={lIdx} style={{ margin: '0.3rem 0', lineHeight: '1.55' }}>
                {renderInlineContent(line)}
              </p>
            );
          })}
        </div>
      );
    });
  };

  return (
    <div className={`math-rendered-content ${className}`} style={{ ...style, lineHeight: '1.6' }}>
      {renderDocumentStructure(text)}
    </div>
  );
};

export default MathRenderer;
