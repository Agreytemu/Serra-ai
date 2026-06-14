/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CodeBlock } from "./CodeBlock";

export interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  // Split content by code blocks to separate code from text
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="w-full text-xs text-sys-text-high leading-relaxed font-sans space-y-2 select-text">
      {parts.map((part, index) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          // Extract block metadata
          const lines = part.split("\n");
          const firstLine = lines[0];
          const language = firstLine.replace("```", "").trim() || "code";
          const code = lines.slice(1, -1).join("\n");
          return <CodeBlock key={index} code={code} language={language} />;
        }

        // Process standard text line-by-line for heading, list, and font emphasis parsing
        const lines = part.split("\n");
        return (
          <div key={index} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();

              // 1. Triple Headers (### Header)
              if (trimmed.startsWith("### ")) {
                return (
                  <h4 key={lineIdx} className="font-display font-bold text-sm tracking-tight text-sys-text-high mt-4.5 mb-2 border-b border-sys-border/20 pb-1 select-text">
                    {parseInlineEmphasis(trimmed.substring(4))}
                  </h4>
                );
              }

              // 2. Double Headers (## Header)
              if (trimmed.startsWith("## ")) {
                return (
                  <h3 key={lineIdx} className="font-display font-extrabold text-sm tracking-tight text-sys-text-high mt-5 mb-2.5 border-b border-sys-border/30 pb-1 select-text">
                    {parseInlineEmphasis(trimmed.substring(3))}
                  </h3>
                );
              }

              // 3. Single Headers (# Header)
              if (trimmed.startsWith("# ")) {
                return (
                  <h2 key={lineIdx} className="font-display font-black text-base tracking-tight text-sys-text-high mt-6 mb-3 border-b border-sys-border/40 pb-1.5 select-text">
                    {parseInlineEmphasis(trimmed.substring(2))}
                  </h2>
                );
              }

              // 4. Bullet lists (- Item or * Item)
              if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                return (
                  <li key={lineIdx} className="list-disc list-inside pl-3 ml-1 text-sys-text-high select-text font-sans">
                    <span>{parseInlineEmphasis(trimmed.substring(2))}</span>
                  </li>
                );
              }

              // 5. Ordered lists (1. Item)
              const orderMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
              if (orderMatch) {
                return (
                  <li key={lineIdx} className="list-decimal list-inside pl-3 ml-1 text-sys-text-high select-text font-sans">
                    <span>{parseInlineEmphasis(orderMatch[2])}</span>
                  </li>
                );
              }

              // 6. Blockquote
              if (trimmed.startsWith("> ")) {
                return (
                  <blockquote key={lineIdx} className="border-l-4 border-sys-purple/50 bg-sys-surface/40 px-4.5 py-2 rounded-r-xl italic text-sys-text-muted mt-2 select-text font-mono text-[11px] leading-relaxed">
                    {parseInlineEmphasis(trimmed.substring(2))}
                  </blockquote>
                );
              }

              // Empty lines
              if (trimmed === "") {
                return <div key={lineIdx} className="h-2" />;
              }

              // Standard block paragraph text
              return (
                <p key={lineIdx} className="leading-relaxed select-text font-sans text-sys-text-high text-[12px] opacity-95">
                  {parseInlineEmphasis(line)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

// Function helper to replace **bold** and `code` patterns inside text lines
function parseInlineEmphasis(text: string): React.ReactNode[] {
  // Regex mapping pattern to find inline bolding (**) or code (`)
  const regex = /(\*\*.*?\*\*|`.*?`)/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-bold text-sys-text-high bg-sys-accent/5 px-0.5 rounded">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={index} className="font-mono text-[10px] bg-[#12131b] border border-sys-border/40 px-1.5 py-0.5 rounded-md text-sys-accent font-semibold">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export default MarkdownRenderer;
