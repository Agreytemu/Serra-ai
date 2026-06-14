/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from "react";
import { Files, Sparkles } from "lucide-react";
import { Chat, Message, AttachedFile, AISettings } from "../../types";
import { ChatHeader } from "./ChatHeader";
import { EmptyState } from "./EmptyState";
import { ChatBubble } from "./ChatBubble";
import { TypingIndicator } from "./TypingIndicator";
import { ChatComposer } from "./ChatComposer";
import { cn } from "../../lib/utils";

export interface ChatContainerProps {
  chat: Chat | null;
  settings: AISettings;
  onSendMessage: (content: string, files: AttachedFile[]) => void;
  onClearChat: () => void;
  onRegenerateLast: () => void;
  isStreaming: boolean;
  onSaveFact: (factText: string) => void;
  className?: string;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({
  chat,
  settings,
  onSendMessage,
  onClearChat,
  onRegenerateLast,
  isStreaming,
  onSaveFact,
  className,
}) => {
  const [inputText, setInputText] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [factSuccessMsg, setFactSuccessMsg] = useState("");

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Maintain fluid, instant scrolling bottom anchors whenever stream chunks load
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [chat?.messages?.length, isStreaming]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      Array.from(e.dataTransfer.files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          setAttachedFiles((prev) => [
            ...prev,
            {
              id: "drag-file-" + Math.random().toString(36).substring(2, 11),
              name: file.name,
              size: file.size,
              type: file.type,
              base64Data: event.target?.result as string,
            },
          ]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSelectPrompt = (text: string) => {
    setInputText(text);
  };

  const triggerSaveFact = (text: string) => {
    if (!text.trim()) return;
    onSaveFact(text);
    setFactSuccessMsg("Stored to TOTOO's long-term memory metrics pool!");
    setTimeout(() => setFactSuccessMsg(""), 3000);
  };

  const speakMessageText = async (message: Message) => {
    if (speakingMessageId === message.id) {
      setSpeakingMessageId(null);
      window.speechSynthesis.cancel();
      return;
    }

    setSpeakingMessageId(message.id);

    try {
      const response = await fetch("/api/voice/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: message.content.replace(/```[\s\S]*?```/g, "[Code snippet omitted]"),
          voiceName: settings.voiceSettings.prebuiltVoiceName || "Kore",
        }),
      });

      const data = await response.json();

      if (data.base64Audio) {
        const audioSrc = `data:audio/wav;base64,${data.base64Audio}`;
        const audio = new Audio(audioSrc);
        audio.volume = settings.voiceSettings.volume / 100;
        audio.play();
        audio.onended = () => setSpeakingMessageId(null);
      } else {
        // Fallback to local default web synthesis text engines
        const utterance = new SpeechSynthesisUtterance(message.content.replace(/```[\s\S]*?```/g, ""));
        utterance.onend = () => setSpeakingMessageId(null);
        window.speechSynthesis.speak(utterance);
      }
    } catch (err) {
      console.error("Speech playback error caught: ", err);
      setSpeakingMessageId(null);
    }
  };

  return (
    <div
      id="chat-workspace-pane"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn("flex flex-col h-full bg-sys-bg relative flex-grow overflow-hidden text-sm font-sans w-full", className)}
    >
      {/* Visual background drag-over panel overlay masking */}
      {isDragging && (
        <div className="absolute inset-0 bg-sys-bg/90 backdrop-blur-md z-40 border-2 border-dashed border-sys-accent flex flex-col items-center justify-center gap-4 text-sys-accent select-none">
          <Files className="w-12 h-12 animate-bounce" />
          <span className="font-display font-semibold text-lg">Drop visuals elements onto active canvas</span>
          <span className="text-xs text-sys-text-muted">Simulate asset mapping instantly</span>
        </div>
      )}

      {/* Main session header */}
      <ChatHeader
        title={chat ? chat.title : "Workspace Sandbox"}
        settings={settings}
        onClearChat={onClearChat}
        showClearButton={!!chat && chat.messages.length > 0}
      />

      {/* Quick feedback banner notice */}
      {factSuccessMsg && (
        <div className="bg-sys-accent/10 border-b border-sys-accent/20 text-sys-accent py-2 px-6 text-xs text-center flex items-center justify-center gap-2 select-none animate-fadeIn">
          <Sparkles className="w-4 h-4 animate-spin shrink-0 text-sys-accent" />
          <span>{factSuccessMsg}</span>
        </div>
      )}

      {/* Primary chat scroll panels */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-6 py-6 space-y-6"
      >
        {!chat || chat.messages.length === 0 ? (
          <EmptyState onSelectPrompt={handleSelectPrompt} />
        ) : (
          <div className="max-w-3xl mx-auto space-y-6 pb-20">
            {chat.messages.map((m, idx) => {
              const isLast = idx === chat.messages.length - 1;

              return (
                <ChatBubble
                  key={m.id || `msg-${idx}`}
                  message={m}
                  index={idx}
                  settings={settings}
                  isLast={isLast}
                  isStreaming={isStreaming}
                  onRegenerateLast={onRegenerateLast}
                  onSaveFact={triggerSaveFact}
                  onSpeakMessage={speakMessageText}
                  speakingMessageId={speakingMessageId}
                />
              );
            })}

            {/* Simulated wave loader frames */}
            {isStreaming && (
              <div className="flex gap-4 items-start animate-fadeIn">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sys-accent to-sys-purple flex items-center justify-center shrink-0 text-sys-bg text-xs font-bold animate-pulse">
                  T
                </div>
                <div className="space-y-2 max-w-[85%] pt-1">
                  <div className="flex items-center gap-2 text-[10px] text-sys-text-muted select-none">
                    <span className="font-semibold text-sys-text-high">TOTOO AI</span>
                    <span>•</span>
                    <span className="text-sys-accent animate-pulse font-medium">Streaming Response...</span>
                  </div>
                  <TypingIndicator />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Text Prompt input composers */}
      <div className="p-4 border-t border-sys-border bg-sys-surface/95 backdrop-blur-md shrink-0">
        <div className="max-w-3xl mx-auto">
          <ChatComposer
            inputText={inputText}
            setInputText={setInputText}
            attachedFiles={attachedFiles}
            setAttachedFiles={setAttachedFiles}
            onSendMessage={onSendMessage}
            isStreaming={isStreaming}
          />

          <div className="text-center text-[10px] text-sys-text-muted mt-3 select-none flex items-center justify-center gap-1.5 font-mono">
            <span>Powered by Gemini 3.5 Flash Model Node</span>
            <span>•</span>
            <span>Standard Rate constraints apply</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatContainer;
