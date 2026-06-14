/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Sparkles } from "lucide-react";
import { SuggestedPrompts, StarterPrompt } from "./SuggestedPrompts";
import { cn } from "../../lib/utils";

export interface EmptyStateProps {
  onSelectPrompt: (text: string) => void;
  prompts?: StarterPrompt[];
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  onSelectPrompt,
  prompts,
  className,
}) => {
  return (
    <div className={cn("max-w-2xl mx-auto py-12 md:py-20 space-y-12 px-4 flex flex-col items-center justify-center font-sans", className)}>
      <div className="text-center space-y-4 flex flex-col items-center">
        {/* Glowing animated visual frame */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sys-accent to-sys-purple flex items-center justify-center shadow-[0_0_30px_rgba(0,240,255,0.35)] animate-pulse">
          <Sparkles className="w-8 h-8 text-sys-bg animate-pulse" />
        </div>
        
        <h2 className="font-display text-2xl md:text-3xl font-black tracking-tight bg-gradient-to-r from-sys-text-high via-sys-text-high/90 to-sys-text-muted bg-clip-text text-transparent">
          What can we build today?
        </h2>
        
        <p className="text-xs text-sys-text-muted max-w-sm mx-auto leading-relaxed font-sans">
          Type a prompt, drag-and-drop a mock graphic layout, or select a prebuilt formula chip to synthesize responses instantly.
        </p>
      </div>

      {/* Suggested prompts options matrix */}
      <SuggestedPrompts onSelectPrompt={onSelectPrompt} prompts={prompts} />
    </div>
  );
};

export default EmptyState;
