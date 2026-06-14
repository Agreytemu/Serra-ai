/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  Send, Sparkles, Image, Check, Copy, Mic, Trash2, 
  HelpCircle, AlertCircle, RefreshCw, Volume2, Files, Info, Maximize2 
} from "lucide-react";
import { Chat, Message, AttachedFile, AISettings } from "../types";

interface ChatViewProps {
  chat: Chat | null;
  settings: AISettings;
  onSendMessage: (content: string, files: AttachedFile[]) => void;
  onClearChat: () => void;
  onRegenerateLast: () => void;
  isStreaming: boolean;
  onSaveFact: (factText: string) => void;
}

export default function ChatView({ 
  chat, 
  settings, 
  onSendMessage, 
  onClearChat, 
  onRegenerateLast,
  isStreaming,
  onSaveFact
}: ChatViewProps) {
  const [inputText, setInputText] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [micActive, setMicActive] = useState(false);
  const [factSuccessMsg, setFactSuccessMsg] = useState("");

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto scroll triggers when stream size changes
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [chat?.messages?.length, isStreaming]);

  // Suggested starter prompts
  const starterPrompts = [
    { title: "Design Systems", text: "Create an elegant tailwind glow style card layout." },
    { title: "TypeScript Help", text: "Explain Type Stripping limits in standard modern Node environments." },
    { title: "Creative Scribe", text: "Synthesize a calm, atmospheric descriptive poem about TOTOO AI." },
    { title: "Performance Fix", text: "How do I optimize large list elements avoiding virtual scroll leaks?" }
  ];

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() && attachedFiles.length === 0) return;
    if (isStreaming) return;

    onSendMessage(inputText, attachedFiles);
    setInputText("");
    setAttachedFiles([]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Process File upload converting images to visual data blocks
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Data = event.target?.result as string;
        const newAttachedFile: AttachedFile = {
          id: "file-" + Math.random().toString(36).substr(2, 9),
          name: file.name,
          size: file.size,
          type: file.type,
          base64Data
        };
        setAttachedFiles((prev) => [...prev, newAttachedFile]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachedFile = (fileId: string) => {
    setAttachedFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  // Clipboard Copier
  const copyToClipboard = (text: string, elementId: string) => {
    navigator.clipboard.writeText(text);
    const trigger = document.getElementById(elementId);
    if (trigger) {
      const originalHtml = trigger.innerHTML;
      trigger.innerHTML = `<span class="text-sys-accent flex items-center gap-1 text-[10px]"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> copied</span>`;
      setTimeout(() => {
        trigger.innerHTML = originalHtml;
      }, 1500);
    }
  };

  // Convert Message using custom mock parsed block generator
  const renderMessageContent = (message: Message, messageIndex: number) => {
    const text = message.content;
    const parts = text.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      if (part.startsWith("```") && part.endsWith("```")) {
        // Extract block details
        const match = part.match(/```(\w*)\n([\s\S]*?)```/);
        const language = match ? match[1] : "code";
        const code = match ? match[2] : part.slice(3, -3);
        const codeElementId = `code-block-${messageIndex}-${index}`;

        return (
          <div key={index} className="my-3 border border-sys-border rounded-lg overflow-hidden font-mono bg-[#0c0d12]">
            <div className="bg-[#141620] px-4 py-2 flex items-center justify-between border-b border-sys-border text-[10px] text-sys-text-muted">
              <span className="uppercase font-semibold text-sys-accent">{language || "text"}</span>
              <button 
                id={`copy-trigger-${messageIndex}-${index}`}
                onClick={() => copyToClipboard(code, `copy-trigger-${messageIndex}-${index}`)}
                className="flex items-center gap-1 hover:text-sys-text-high transition-colors text-[10px]"
              >
                <Copy className="w-3.5 h-3.5" /> copy
              </button>
            </div>
            <pre className="p-4 text-xs overflow-x-auto select-text font-mono text-sys-text-high leading-relaxed">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      // Handle simple formatting like bold or bullet lists inline
      return (
        <span key={index} className="whitespace-pre-wrap select-text leading-relaxed">
          {part}
        </span>
      );
    });
  };

  // Text voiceover utilizing TTS synthesis on the server proxy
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
          voiceName: settings.voiceSettings.prebuiltVoiceName || "Kore"
        })
      });

      const data = await response.json();

      if (data.base64Audio) {
        const audioSrc = `data:audio/wav;base64,${data.base64Audio}`;
        const audio = new Audio(audioSrc);
        audio.volume = settings.voiceSettings.volume / 100;
        audio.play();
        audio.onended = () => setSpeakingMessageId(null);
      } else {
        // Fallback to local browser speech synthesis
        const utterance = new SpeechSynthesisUtterance(message.content.replace(/```[\s\S]*?```/g, ""));
        utterance.onend = () => setSpeakingMessageId(null);
        window.speechSynthesis.speak(utterance);
      }
    } catch (err) {
      console.error("VoiceSynthesis trigger failed:", err);
      setSpeakingMessageId(null);
    }
  };

  const handleMicTrigger = () => {
    if (micActive) {
      setMicActive(false);
      setInputText((prev) => prev + " (Simulated voice prompt received successfully)");
    } else {
      setMicActive(true);
      // Simulate speech-to-text ping
      setTimeout(() => {
        setMicActive(false);
        setInputText((prev) => prev + " TOTOO AI, explain the core neural state mechanism.");
      }, 2500);
    }
  };

  // Memory Saver Trigger
  const triggerSaveFact = (text: string) => {
    if (!text.trim()) return;
    onSaveFact(text);
    setFactSuccessMsg("Stored to TOTOO's long-term visual memory facts index!");
    setTimeout(() => setFactSuccessMsg(""), 3000);
  };

  return (
    <div 
      id="chat-workspace-pane" 
      className="flex flex-col h-full bg-sys-bg relative flex-grow overflow-hidden text-sm"
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        // Map drag dropped image inputs
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          const files = Array.from(e.dataTransfer.files);
          files.forEach((file: File) => {
            const reader = new FileReader();
            reader.onload = (event) => {
              setAttachedFiles((prev) => [...prev, {
                id: "file-drop-" + Math.random().toString(36).substr(2, 9),
                name: file.name,
                size: file.size,
                type: file.type,
                base64Data: event.target?.result as string
              }]);
            };
            reader.readAsDataURL(file);
          });
        }
      }}
    >
      {/* File dragging visual mask overlay */}
      {isDragging && (
        <div className="absolute inset-0 bg-sys-bg/90 backdrop-blur-md z-40 border-2 border-dashed border-sys-accent flex flex-col items-center justify-center gap-4 text-sys-accent">
          <Files className="w-12 h-12 animate-bounce" />
          <span className="font-display font-semibold text-lg">Drop visuals elements onto active canvas</span>
          <span className="text-xs text-sys-text-muted">Simulate asset mapping instantly</span>
        </div>
      )}

      {/* Header bar */}
      <div className="h-14 border-b border-sys-border px-6 flex items-center justify-between shrink-0 bg-sys-surface">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-sys-accent animate-pulse" />
          <span className="font-display font-semibold tracking-wide text-sys-text-high">
            {chat ? chat.title : "Workspace Sandbox"}
          </span>
          <span className="text-[10px] text-sys-text-muted bg-sys-surface px-2 py-0.5 rounded border border-sys-border ml-2 font-mono uppercase">
            {settings.userNickname} Profile
          </span>
        </div>

        <div className="flex items-center gap-3">
          {chat && chat.messages.length > 0 && (
            <button 
              id="clear-workspace-btn"
              onClick={onClearChat}
              className="px-3 py-1.5 border border-sys-border bg-sys-surface hover:text-red-400 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear History
            </button>
          )}
          <span className="text-xs text-sys-text-muted hidden md:flex items-center gap-1 bg-sys-surface/60 border border-sys-border/55 px-2.5 py-1 rounded">
            <Info className="w-3.5 h-3.5 text-sys-accent" /> Mode: {settings.memoryEnabled ? "Active Cognition" : "Ephemeral"}
          </span>
        </div>
      </div>

      {factSuccessMsg && (
        <div className="bg-sys-accent/15 border-b border-sys-accent/30 text-sys-accent py-2 px-6 text-xs text-center flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 animate-spin" />
          <span>{factSuccessMsg}</span>
        </div>
      )}

      {/* Messages Canvas Scroll Board */}
      <div 
        ref={scrollContainerRef}
        className="flex-grow overflow-y-auto px-6 py-6 space-y-6"
      >
        {(!chat || chat.messages.length === 0) ? (
          /* EMPTY VIEW - Prompt suggestions bento matrix */
          <div className="max-w-2xl mx-auto py-12 md:py-20 space-y-12">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sys-accent to-sys-purple flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(0,240,255,0.3)]">
                <Sparkles className="w-8 h-8 text-sys-bg animate-pulse" />
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight bg-gradient-to-r from-sys-text-high to-sys-text-muted bg-clip-text text-transparent">
                What can we build today?
              </h2>
              <p className="text-xs text-sys-text-muted max-w-sm mx-auto">
                Type a prompt, drag-and-drop a mock graphic layout, or select a prebuilt formula chip to synthesize responses instantly.
              </p>
            </div>

            {/* Bento Suggested Cells */}
            <div className="grid sm:grid-cols-2 gap-4">
              {starterPrompts.map((chip, idx) => (
                <button
                  key={idx}
                  id={`starter-${idx}`}
                  onClick={() => setInputText(chip.text)}
                  className="p-4 rounded-xl border border-sys-border bg-sys-surface hover:border-sys-accent/40 text-left hover:bg-sys-card hover:-translate-y-0.5 transition-all flex flex-col justify-between group cursor-pointer"
                >
                  <span className="text-[10px] font-mono tracking-wider uppercase text-sys-accent group-hover:text-sys-purple transition-colors mb-2">
                    {chip.title}
                  </span>
                  <p className="text-xs text-sys-text-high font-medium leading-relaxed">
                    {chip.text}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* MESSAGE STREAM */
          <div className="max-w-3xl mx-auto space-y-6 pb-20">
            {chat.messages.map((m, index) => {
              const isAssistant = m.role === "assistant" || m.role === "model";
              const messageId = `msg-${m.id || index}`;

              return (
                <div 
                  key={messageId}
                  className={`flex gap-4 ${isAssistant ? "items-start" : "items-start flex-row-reverse"}`}
                >
                  {/* Avatar Icon */}
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-display text-xs font-bold font-mono ${isAssistant ? "bg-gradient-to-tr from-sys-accent to-sys-purple text-sys-bg" : "bg-sys-card border border-sys-border text-sys-text-high"}`}>
                    {isAssistant ? "T" : "U"}
                  </div>

                  {/* Bubble Container */}
                  <div className="space-y-2 max-w-[85%]">
                    {/* Header Details */}
                    <div className={`flex items-center gap-2 text-[10px] text-sys-text-muted ${isAssistant ? "justify-start" : "justify-end"}`}>
                      <span className="font-semibold text-sys-text-high">{isAssistant ? "TOTOO AI" : "You"}</span>
                      <span>•</span>
                      <span>{m.timestamp || "Just now"}</span>
                    </div>

                    {/* Files Attached Visual Blocks */}
                    {m.attachedFiles && m.attachedFiles.length > 0 && (
                      <div className="flex flex-wrap gap-2 py-1 justify-end">
                        {m.attachedFiles.map((f) => (
                          <div key={f.id} className="p-1.5 rounded-lg border border-sys-border bg-sys-surface/80 flex items-center gap-2 max-w-[200px]">
                            {f.base64Data && f.type.startsWith("image") ? (
                              <img src={f.base64Data} className="w-8 h-8 rounded object-cover" />
                            ) : (
                              <div className="w-8 h-8 rounded bg-sys-bg flex items-center justify-center text-[10px] font-mono">FILE</div>
                            )}
                            <div className="text-left overflow-hidden">
                              <div className="text-[10px] font-medium text-sys-text-high truncate">{f.name}</div>
                              <div className="text-[8px] text-sys-text-muted">{(f.size / 1024).toFixed(1)} KB</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Text Area */}
                    <div className={`p-4 rounded-xl text-xs shadow-md border ${isAssistant ? "bg-sys-surface/50 border-sys-border text-sys-text-high markdown-body" : "bg-sys-card border-sys-purple/10 text-sys-text-high text-right flex justify-end"}`}>
                      <div className="w-full text-left">
                        {renderMessageContent(m, index)}
                      </div>
                    </div>

                    {/* Interactive Actions Grid */}
                    {isAssistant && (
                      <div className="flex items-center gap-3.5 py-1">
                        <button 
                          id={`tts-trigger-${index}`}
                          onClick={() => speakMessageText(m)}
                          className={`text-sys-text-muted hover:text-sys-accent transition-colors flex items-center gap-1 text-[10px] cursor-pointer ${speakingMessageId === m.id ? "text-sys-accent animate-pulse" : ""}`}
                          title="Vocalize this message response"
                        >
                          <Volume2 className="w-3.5 h-3.5" /> Speak
                        </button>
                        <button 
                          id={`copy-msg-trigger-${index}`}
                          onClick={() => copyToClipboard(m.content, `copy-msg-trigger-${index}`)}
                          className="text-sys-text-muted hover:text-sys-accent transition-colors flex items-center gap-1 text-[10px] cursor-pointer"
                          title="Copy text content to clipboard"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </button>
                        {settings.memoryEnabled && (
                          <button 
                            id={`mem-save-${index}`}
                            onClick={() => triggerSaveFact(m.content.slice(0, 100) + "...")}
                            className="text-sys-text-muted hover:text-sys-purple transition-colors flex items-center gap-1 text-[10px] cursor-pointer"
                            title="Save facts of this chat response to Memory"
                          >
                            <Sparkles className="w-3.5 h-3.5" /> Save Fact
                          </button>
                        )}
                        {index === chat.messages.length - 1 && !isStreaming && (
                          <button 
                            id="regenerate-last-trigger"
                            onClick={onRegenerateLast}
                            className="text-sys-text-muted hover:text-sys-accent transition-colors flex items-center gap-1 text-[10px] ml-auto cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" /> Regenerate
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Dynamic Loading stream animation blocks */}
            {isStreaming && (
              <div className="flex gap-4 items-start">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sys-accent to-sys-purple flex items-center justify-center shrink-0 text-sys-bg text-xs font-bold animate-pulse font-sans">
                  T
                </div>
                <div className="space-y-2 max-w-[85%] pt-1">
                  <div className="flex items-center gap-2 text-[10px] text-sys-text-muted">
                    <span className="font-semibold text-sys-text-high">TOTOO AI</span>
                    <span>•</span>
                    <span className="text-sys-accent animate-pulse">Streaming Response...</span>
                  </div>
                  {/* Simulated loading waveform */}
                  <div className="p-4 rounded-xl border border-sys-border bg-sys-surface/30 text-xs flex items-center gap-2">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-3 bg-sys-accent rounded animate-bounce [animation-delay:0.1s]"></div>
                      <div className="w-1.5 h-5 bg-sys-accent rounded animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-1.5 h-2 bg-sys-accent rounded animate-bounce [animation-delay:0.3s]"></div>
                    </div>
                    <span className="text-sys-text-muted italic">Processing neural tokens...</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Inputs Builder Overlay Area */}
      <div className="p-4 border-t border-sys-border bg-sys-surface/95 backdrop-blur-md shrink-0">
        <div className="max-w-3xl mx-auto space-y-3">
          
          {/* File attach previews block */}
          {attachedFiles.length > 0 && (
            <div className="flex flex-wrap gap-2.5 p-2 bg-sys-surface rounded-xl border border-sys-border">
              {attachedFiles.map((file) => (
                <div key={file.id} className="relative group p-1.5 rounded-lg border border-sys-border bg-sys-bg flex items-center gap-2">
                  {file.base64Data && file.type.startsWith("image") ? (
                    <img src={file.base64Data} className="w-7 h-7 rounded object-cover" />
                  ) : (
                    <div className="w-7 h-7 bg-sys-surface flex items-center justify-center text-[8px] font-mono">FILE</div>
                  )}
                  <span className="text-[10px] max-w-[110px] truncate text-sys-text-high">{file.name}</span>
                  <button 
                    onClick={() => removeAttachedFile(file.id)}
                    className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-red-500/80 hover:bg-red-500 text-white flex items-center justify-center text-[10px] border border-sys-bg cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Interactive Form Textarea */}
          <form onSubmit={handleSend} className="relative bg-sys-surface border border-sys-border focus-within:border-sys-accent rounded-xl p-2.5 transition-all flex items-end gap-2 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            
            <button 
              id="file-attachments-btn"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 border border-sys-border bg-sys-bg hover:bg-sys-card text-sys-text-muted hover:text-sys-text-high rounded-lg transition-colors cursor-pointer shrink-0"
              title="Upload file or images"
            >
              <Image className="w-4 h-4" />
            </button>
            <input 
              ref={fileInputRef}
              type="file" 
              multiple 
              onChange={handleFileUpload}
              className="hidden" 
              accept="image/*,application/pdf,text/*"
            />

            <textarea 
              id="msg-compose-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={isStreaming ? "Wait for streamer to conclude..." : "Ask TOTOO AI anything or drops visuals to assess..."}
              disabled={isStreaming}
              rows={1}
              className="flex-grow bg-transparent border-0 ring-0 focus:ring-0 resize-none text-xs text-sys-text-high max-h-[140px] focus:outline-none placeholder:text-sys-text-muted font-sans py-2 px-1 focus:border-0"
            />

            {/* Vocal Mic Waves preview wrapper */}
            {micActive && (
              <div className="absolute left-14 right-24 bottom-3 top-3 bg-sys-surface flex items-center justify-center gap-1 z-10">
                <div className="w-1 h-3.5 bg-sys-accent rounded animate-bounce"></div>
                <div className="w-1 h-5.5 bg-sys-accent rounded animate-bounce [animation-delay:0.1s]"></div>
                <div className="w-1 h-4.5 bg-sys-accent rounded animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1 h-2.5 bg-sys-accent rounded animate-bounce [animation-delay:0.3s]"></div>
                <span className="text-[10px] text-sys-text-muted italic ml-2">Recording voiceover prompt...</span>
              </div>
            )}

            <div className="flex items-center gap-1.5 shrink-0">
              <button 
                id="composed-nav-mic"
                type="button"
                onClick={handleMicTrigger}
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${micActive ? "bg-sys-accent border-sys-accent text-sys-bg" : "bg-sys-bg border-sys-border hover:bg-sys-card text-sys-text-muted hover:text-sys-text-high"}`}
                title="Input voice script prompt"
              >
                <Mic className="w-4 h-4" />
              </button>

              <button 
                id="composed-nav-send"
                type="submit"
                disabled={isStreaming || (!inputText.trim() && attachedFiles.length === 0)}
                className="p-2 rounded-lg bg-gradient-to-r from-sys-accent to-sys-purple text-sys-bg self-end font-semibold shadow-md active:scale-95 disabled:opacity-30 disabled:pointer-events-none hover:brightness-110 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Guidelines disclaimer metrics */}
          <div className="text-center text-[10px] text-sys-text-muted flex items-center justify-center gap-2">
            <span>Powered by Gemini 3.5 Flash Model Node</span>
            <span>•</span>
            <span>Standard Rate constraints apply</span>
          </div>

        </div>
      </div>
    </div>
  );
}
