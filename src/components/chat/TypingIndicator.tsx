/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { cn } from "../../lib/utils";

export interface TypingIndicatorProps {
  className?: string;
  message?: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ 
  className, 
  message = "TOTOO is processing tokens..." 
}) => {
  return (
    <div 
      className={cn("flex items-center gap-3.5 p-4 rounded-xl border border-sys-border bg-sys-surface/30 text-xs w-fit select-none", className)}
      role="status"
      aria-live="polite"
      aria-label="Agent is typing"
    >
      <div className="flex gap-1.5 items-center shrink-0">
        <div className="w-1.5 h-3.5 bg-sys-accent rounded-full animate-bounce [animation-delay:0.1s]"></div>
        <div className="w-1.5 h-5.5 bg-sys-accent rounded-full animate-bounce [animation-delay:0.2s]"></div>
        <div className="w-1.5 h-3 bg-sys-accent rounded-full animate-bounce [animation-delay:0.3s]"></div>
      </div>
      <span className="text-sys-text-muted italic select-none">
        {message}
      </span>
    </div>
  );
};

export default TypingIndicator;
