/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from "react";
import { Send, Image as ImageIcon, Mic, X } from "lucide-react";
import { AttachedFile } from "../../types";
import { cn } from "../../lib/utils";

export interface ChatComposerProps {
  inputText: string;
  setInputText: (text: string) => void;
  attachedFiles: AttachedFile[];
  setAttachedFiles: React.Dispatch<React.SetStateAction<AttachedFile[]>>;
  onSendMessage: (content: string, files: AttachedFile[]) => void;
  isStreaming: boolean;
  className?: string;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  inputText,
  setInputText,
  attachedFiles,
  setAttachedFiles,
  onSendMessage,
  isStreaming,
  className,
}) => {
  const [micActive, setMicActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea heights to match user text volume
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(140, textareaRef.current.scrollHeight)}px`;
    }
  }, [inputText]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && attachedFiles.length === 0) return;
    if (isStreaming) return;

    onSendMessage(inputText, attachedFiles);
    setInputText("");
    setAttachedFiles([]);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Data = event.target?.result as string;
        const newAttachedFile: AttachedFile = {
          id: "composer-file-" + Math.random().toString(36).substring(2, 11),
          name: file.name,
          size: file.size,
          type: file.type,
          base64Data,
        };
        setAttachedFiles((prev) => [...prev, newAttachedFile]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachedFile = (fileId: string) => {
    setAttachedFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleMicTrigger = () => {
    if (micActive) {
      setMicActive(false);
      setInputText((prev) => prev + " (Simulated voice prompt received successfully)");
    } else {
      setMicActive(true);
      setTimeout(() => {
        setMicActive(false);
        setInputText((prev) => prev + " TOTOO AI, explain the core neural state mechanism.");
      }, 2500);
    }
  };

  return (
    <div className={cn("space-y-3 font-sans select-none", className)}>
      {/* File attachments list preview band */}
      {attachedFiles.length > 0 && (
        <div className="flex flex-wrap gap-2.5 p-2 bg-sys-surface rounded-xl border border-sys-border">
          {attachedFiles.map((file) => (
            <div key={file.id} className="relative group p-1.5 rounded-lg border border-sys-border bg-sys-bg flex items-center gap-2 select-none">
              {file.base64Data && file.type.startsWith("image") ? (
                <img src={file.base64Data} className="w-7 h-7 rounded object-cover" alt="attachment preview" />
              ) : (
                <div className="w-7 h-7 bg-sys-surface flex items-center justify-center text-[8px] font-mono rounded">FILE</div>
              )}
              <span className="text-[10px] max-w-[110px] truncate text-sys-text-high font-medium">{file.name}</span>
              <button
                type="button"
                onClick={() => removeAttachedFile(file.id)}
                className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-red-500/80 hover:bg-red-500 text-white flex items-center justify-center text-[10px] border border-sys-bg cursor-pointer transition-colors"
                aria-label="Remove uploaded file"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Primary compose block */}
      <form
        onSubmit={handleSend}
        className="relative bg-sys-surface border border-sys-border focus-within:border-sys-accent/60 rounded-xl p-2.5 transition-all flex items-end gap-2 shadow-[0_4px_24px_rgba(0,0,0,0.3)]"
      >
        {/* Upload attachment handler initiator button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2 border border-sys-border bg-sys-bg hover:bg-sys-card text-sys-text-muted hover:text-sys-text-high rounded-lg transition-colors cursor-pointer shrink-0 outline-hidden focus-visible:ring-1 focus-visible:ring-sys-accent/40"
          title="Upload file or images"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileUpload}
          className="hidden"
          accept="image/*,application/pdf,text/*"
        />

        {/* Text Area prompt input */}
        <textarea
          ref={textareaRef}
          id="msg-compose-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder={isStreaming ? "Wait for streamer to conclude..." : "Ask TOTOO AI anything or drops visuals to assess..."}
          disabled={isStreaming}
          rows={1}
          className="flex-grow bg-transparent border-0 ring-0 focus:ring-0 resize-none text-xs text-sys-text-high max-h-[140px] focus:outline-hidden placeholder:text-sys-text-muted/50 font-sans py-2 px-1 leading-normal"
        />

        {/* Vocal waves mic overlays */}
        {micActive && (
          <div className="absolute left-14 right-24 bottom-3 top-3 bg-sys-surface flex items-center justify-center gap-1.5 z-10 select-none">
            <div className="w-1 h-3.5 bg-sys-accent rounded-full animate-bounce [animation-delay:0.12s]"></div>
            <div className="w-1 h-5.5 bg-sys-accent rounded-full animate-bounce [animation-delay:0.24s]"></div>
            <div className="w-1 h-4.5 bg-sys-accent rounded-full animate-bounce [animation-delay:0.36s]"></div>
            <div className="w-1 h-2.5 bg-sys-accent rounded-full animate-bounce [animation-delay:0.48s]"></div>
            <span className="text-[10px] text-sys-text-muted italic ml-2">Recording voiceover prompt...</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0 select-none">
          {/* Active audio recording capture control */}
          <button
            type="button"
            onClick={handleMicTrigger}
            className={cn(
              "p-2 rounded-lg border transition-all cursor-pointer outline-hidden focus-visible:ring-1",
              micActive
                ? "bg-sys-accent border-sys-accent text-sys-bg focus-visible:ring-sys-accent/35"
                : "bg-sys-bg border-sys-border hover:bg-sys-card text-sys-text-muted hover:text-sys-text-high focus-visible:ring-sys-border"
            )}
            title="Input vocal transcript"
          >
            <Mic className="w-4 h-4" />
          </button>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={isStreaming || (!inputText.trim() && attachedFiles.length === 0)}
            className="p-2 rounded-lg bg-gradient-to-r from-sys-accent to-sys-purple text-sys-bg self-end font-semibold shadow-md active:scale-95 disabled:opacity-30 disabled:pointer-events-none hover:brightness-110 transition-all cursor-pointer outline-hidden focus-visible:ring-1 focus-visible:ring-sys-purple/50"
            title="Send Message"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatComposer;
