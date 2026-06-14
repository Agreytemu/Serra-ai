/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Info, Trash2 } from "lucide-react";
import { AISettings } from "../../types";
import { cn } from "../../lib/utils";

export interface ChatHeaderProps {
  title?: string;
  settings: AISettings;
  onClearChat?: () => void;
  showClearButton?: boolean;
  className?: string;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  title = "Workspace Sandbox",
  settings,
  onClearChat,
  showClearButton = true,
  className,
}) => {
  return (
    <div className={cn("h-14 border-b border-sys-border px-6 flex items-center justify-between shrink-0 bg-sys-surface font-sans select-none", className)}>
      <div className="flex items-center gap-2">
        <div className="w-2.5 h-2.5 rounded-full bg-sys-accent animate-pulse" />
        <span className="font-display font-bold tracking-wide text-sys-text-high">
          {title}
        </span>
        
        {settings.userNickname && (
          <span className="text-[10px] text-sys-text-muted bg-sys-bg px-2 py-0.5 rounded-md border border-sys-border/50 ml-2 font-mono uppercase tracking-wider font-semibold">
            {settings.userNickname} PROFILE
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Memory status indicator */}
        <span className="text-[10px] font-mono tracking-wider text-sys-text-muted hidden md:flex items-center gap-1.5 bg-sys-bg border border-sys-border/80 px-2.5 py-1 rounded-md">
          <Info className="w-3.5 h-3.5 text-sys-accent shrink-0" /> 
          <span>MODE: {settings.memoryEnabled ? "ACTIVE COGNITION" : "EPHEMERAL"}</span>
        </span>

        {/* Clear workspace actions trigger button */}
        {showClearButton && onClearChat && (
          <button
            id="clear-workspace-btn"
            onClick={onClearChat}
            className="px-3 py-1.5 border border-sys-border bg-sys-bg hover:bg-sys-surface/80 text-sys-text-muted hover:text-red-400 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer outline-hidden focus-visible:ring-1 focus-visible:ring-red-400"
            title="Purge current workspace chats buffer"
            type="button"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span className="font-medium">Clear History</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default ChatHeader;
