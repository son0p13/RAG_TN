import React from 'react';
import katex from 'katex';

/**
 * MathRenderer component for rendering text containing inline ($...$) or block ($$...$$) LaTeX equations.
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

  // Split by $$...$$ and $...$
  const renderFormattedText = (raw) => {
    // Regex matches $$...$$ (display) or $...$ (inline)
    const regex = /(\$\$[\s\S]*?\$\$|\$[^\$\n]+?\$)/g;
    const parts = raw.split(regex);

    return parts.map((part, index) => {
      if (part.startsWith('$$') && part.endsWith('$$')) {
        const math = part.slice(2, -2);
        const html = renderFormula(math, true);
        return (
          <span 
            key={index} 
            className="katex-display-wrapper"
            dangerouslySetInnerHTML={{ __html: html }} 
          />
        );
      } else if (part.startsWith('$') && part.endsWith('$')) {
        const math = part.slice(1, -1);
        const html = renderFormula(math, false);
        return (
          <span 
            key={index} 
            className="katex-inline-wrapper"
            dangerouslySetInnerHTML={{ __html: html }} 
          />
        );
      } else {
        // Plain text segment (may contain newlines)
        return <span key={index}>{part}</span>;
      }
    });
  };

  return (
    <span className={`math-rendered-content ${className}`} style={style}>
      {renderFormattedText(text)}
    </span>
  );
};

export default MathRenderer;
