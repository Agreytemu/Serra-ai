/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "../../lib/utils";

export interface CodeBlockProps {
  code: string;
  language?: string;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language = "code", className }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code snippet: ", err);
    }
  };

  return (
    <div className={cn("relative my-4.5 border border-sys-border rounded-xl bg-[#0a0b10] overflow-hidden group font-mono", className)}>
      {/* Code Header Actions */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#12131b] border-b border-sys-border/60 select-none">
        <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-sys-accent">
          {language || "code"}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-mono text-sys-text-muted hover:text-sys-text-high hover:bg-sys-bg border border-transparent hover:border-sys-border/30 transition-all cursor-pointer"
          aria-label={copied ? "Code copied successfully" : "Copy code snippet"}
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-sys-accent shrink-0" />
              <span className="text-sys-accent">copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 shrink-0" />
              <span>copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Content Area */}
      <pre className="p-4.5 text-xs overflow-x-auto select-text font-mono text-sys-text-high leading-relaxed bg-transparent">
        <code>{code.trim()}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
