/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Sparkles } from "lucide-react";
import { cn } from "../../lib/utils";

export interface StarterPrompt {
  title: string;
  text: string;
}

export interface SuggestedPromptsProps {
  prompts?: StarterPrompt[];
  onSelectPrompt: (text: string) => void;
  className?: string;
}

const DEFAULT_STARTER_PROMPTS: StarterPrompt[] = [
  { title: "Design Systems", text: "Create an elegant tailwind glow style card layout." },
  { title: "TypeScript Help", text: "Explain Type Stripping limits in standard modern Node environments." },
  { title: "Creative Scribe", text: "Synthesize a calm, atmospheric descriptive poem about TOTOO AI." },
  { title: "Performance Fix", text: "How do I optimize large list elements avoiding virtual scroll leaks?" }
];

export const SuggestedPrompts: React.FC<SuggestedPromptsProps> = ({
  prompts = DEFAULT_STARTER_PROMPTS,
  onSelectPrompt,
  className
}) => {
  return (
    <div className={cn("grid sm:grid-cols-2 gap-4 w-full select-none", className)}>
      {prompts.map((prompt, idx) => (
        <button
          key={idx}
          id={`starter-chip-${idx}`}
          onClick={() => onSelectPrompt(prompt.text)}
          className="p-4 rounded-xl border border-sys-border bg-sys-surface hover:border-sys-accent/40 text-left hover:bg-sys-card hover:-translate-y-0.5 transition-all flex flex-col justify-between group cursor-pointer outline-hidden focus-visible:ring-2 focus-visible:ring-sys-accent/30"
          type="button"
        >
          <span className="text-[10px] font-bold font-mono tracking-wider uppercase text-sys-accent group-hover:text-sys-purple transition-colors mb-2 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-sys-accent" />
            {prompt.title}
          </span>
          <p className="text-xs text-sys-text-high font-semibold leading-normal">
            {prompt.text}
          </p>
        </button>
      ))}
    </div>
  );
};

export default SuggestedPrompts;
