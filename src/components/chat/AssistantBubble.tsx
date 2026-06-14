/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Copy, Volume2, Sparkles, RefreshCw, Check } from "lucide-react";
import { Message, AISettings } from "../../types";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { cn } from "../../lib/utils";

export interface AssistantBubbleProps {
  message: Message;
  index: number;
  settings: AISettings;
  isLast?: boolean;
  isStreaming?: boolean;
  onRegenerateLast?: () => void;
  onSaveFact?: (factText: string) => void;
  onSpeakMessage?: (message: Message) => void;
  speakingMessageId?: string | null;
  className?: string;
}

export const AssistantBubble: React.FC<AssistantBubbleProps> = ({
  message,
  index,
  settings,
  isLast = false,
  isStreaming = false,
  onRegenerateLast,
  onSaveFact,
  onSpeakMessage,
  speakingMessageId,
  className,
}) => {
  const [copied, setCopied] = useState(false);
  const [factSaved, setFactSaved] = useState(false);

  const isSpeaking = speakingMessageId === message.id;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy assistant response text: ", err);
    }
  };

  const handleSaveFact = () => {
    if (!onSaveFact) return;
    onSaveFact(message.content.slice(0, 100) + "...");
    setFactSaved(true);
    setTimeout(() => setFactSaved(false), 3000);
  };

  return (
    <div className={cn("flex gap-4 items-start w-full font-sans", className)}>
      {/* T-Avatar Gradient Icon */}
      <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sys-accent to-sys-purple text-sys-bg flex items-center justify-center shrink-0 font-display text-xs font-bold font-mono select-none font-sans">
        T
      </div>

      <div className="space-y-1.5 max-w-[85%] w-full flex flex-col items-start text-left">
        {/* Header Details */}
        <div className="flex items-center gap-2 text-[10px] text-sys-text-muted select-none">
          <span className="font-semibold text-sys-text-high">TOTOO AI</span>
          <span>•</span>
          <span>{message.timestamp || "Just now"}</span>
        </div>

        {/* Text Container bubble */}
        <div className="p-4 rounded-xl text-xs bg-sys-surface/50 border border-sys-border text-sys-text-high shadow-md w-full markdown-body select-text">
          <MarkdownRenderer content={message.content} />
        </div>

        {/* Dynamic Context Actions Bar */}
        <div className="flex flex-wrap items-center gap-3.5 py-1 select-none w-full">
          {/* TTS Audio Speech synthesis action */}
          {onSpeakMessage && (
            <button
              id={`tts-trigger-${index}`}
              type="button"
              onClick={() => onSpeakMessage(message)}
              className={cn(
                "text-sys-text-muted hover:text-sys-accent transition-colors flex items-center gap-1 text-[10px] cursor-pointer",
                isSpeaking && "text-sys-accent animate-pulse font-medium"
              )}
              title="Vocalize this message response"
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>{isSpeaking ? "Speaking" : "Speak"}</span>
            </button>
          )}

          {/* Copy bubble content triggers */}
          <button
            id={`copy-msg-trigger-${index}`}
            type="button"
            onClick={handleCopy}
            className="text-sys-text-muted hover:text-sys-accent transition-colors flex items-center gap-1 text-[10px] cursor-pointer"
            title="Copy response content to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-sys-accent shrink-0" />
                <span className="text-sys-accent font-medium">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>Copy</span>
              </>
            )}
          </button>

          {/* Storing fact snippets options */}
          {settings.memoryEnabled && onSaveFact && (
            <button
              id={`mem-save-${index}`}
              type="button"
              onClick={handleSaveFact}
              className={cn(
                "text-sys-text-muted hover:text-sys-purple transition-colors flex items-center gap-1 text-[10px] cursor-pointer",
                factSaved && "text-sys-purple font-semibold animate-pulse"
              )}
              title="Save facts of this response to Memory"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{factSaved ? "Fact Saved" : "Save Fact"}</span>
            </button>
          )}

          {/* Last response regeneration controls */}
          {isLast && !isStreaming && onRegenerateLast && (
            <button
              id="regenerate-last-trigger"
              type="button"
              onClick={onRegenerateLast}
              className="text-sys-text-muted hover:text-sys-accent/90 transition-all flex items-center gap-1 text-[10px] ml-auto cursor-pointer"
              title="Regenerate last system block prompt response"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>Regenerate</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssistantBubble;
