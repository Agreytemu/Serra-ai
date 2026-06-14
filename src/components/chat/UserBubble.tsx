/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Message, AttachedFile } from "../../types";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { cn } from "../../lib/utils";

export interface UserBubbleProps {
  message: Message;
  senderName?: string;
  avatarLetter?: string;
  className?: string;
}

export const UserBubble: React.FC<UserBubbleProps> = ({
  message,
  senderName = "You",
  avatarLetter = "U",
  className,
}) => {
  return (
    <div className={cn("flex gap-4 items-start flex-row-reverse w-full font-sans", className)}>
      {/* Visual Avatar Placeholder */}
      <div className="w-8 h-8 rounded-lg bg-sys-card border border-sys-border text-sys-text-high flex items-center justify-center shrink-0 font-display text-xs font-bold font-mono select-none">
        {avatarLetter}
      </div>

      {/* Bubble core structure */}
      <div className="space-y-1.5 max-w-[85%] flex flex-col items-end">
        {/* Detail details row */}
        <div className="flex items-center gap-2 text-[10px] text-sys-text-muted select-none">
          <span className="font-semibold text-sys-text-high">{senderName}</span>
          <span>•</span>
          <span>{message.timestamp || "Just now"}</span>
        </div>

        {/* Upload previews within bubble */}
        {message.attachedFiles && message.attachedFiles.length > 0 && (
          <div className="flex flex-wrap gap-2.5 py-1 justify-end select-none">
            {message.attachedFiles.map((file) => (
              <div key={file.id} className="p-1.5 rounded-lg border border-sys-border bg-sys-surface/80 flex items-center gap-2 max-w-[200px]">
                {file.base64Data && file.type.startsWith("image") ? (
                  <img src={file.base64Data} className="w-8 h-8 rounded object-cover" alt="attachment" />
                ) : (
                  <div className="w-8 h-8 rounded bg-sys-bg flex items-center justify-center text-[8px] font-mono select-none">FILE</div>
                )}
                <div className="text-left overflow-hidden select-none">
                  <div className="text-[10px] font-medium text-sys-text-high truncate">{file.name}</div>
                  <div className="text-[8px] text-sys-text-muted">{(file.size / 1024).toFixed(1)} KB</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Text Container bubble */}
        <div className="p-4 rounded-xl text-xs bg-sys-card border border-sys-purple/10 text-sys-text-high shadow-md w-full max-w-full text-right flex justify-end">
          <div className="w-full text-left font-sans select-text">
            <MarkdownRenderer content={message.content} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserBubble;
