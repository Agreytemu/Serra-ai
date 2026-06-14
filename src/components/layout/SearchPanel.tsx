import React, { useState, useEffect, useRef } from "react";
import { Search, MessageSquare, ArrowRight, CornerDownLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Chat } from "../../types";
import { Input } from "../ui/Input";
import { Badge } from "../ui/Badge";

export interface SearchPanelProps {
  isOpen: boolean;
  onClose: () => void;
  chats: Chat[];
  onSelectChat: (id: string) => void;
}

export const SearchPanel: React.FC<SearchPanelProps> = ({ isOpen, onClose, chats, onSelectChat }) => {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter conversations based on query matches
  const filteredChats = query.trim() === "" 
    ? [] 
    : chats.filter(chat => {
        const titleMatch = chat.title?.toLowerCase().includes(query.toLowerCase());
        const messageMatch = chat.messages?.some(msg => 
          msg.content?.toLowerCase().includes(query.toLowerCase())
        );
        return titleMatch || messageMatch;
      });

  // Focus input automatically when search is triggered
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Click outside listener
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen, onClose]);

  // Keyboard navigation within suggestions
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex(prev => 
          filteredChats.length > 0 ? (prev + 1) % filteredChats.length : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex(prev => 
          filteredChats.length > 0 ? (prev - 1 + filteredChats.length) % filteredChats.length : 0
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredChats.length > 0 && filteredChats[selectedIndex]) {
          onSelectChat(filteredChats[selectedIndex].id);
          onClose();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filteredChats, selectedIndex, onSelectChat, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-sys-bg/85 backdrop-blur-md cursor-pointer"
            onClick={onClose}
          />

          {/* Modal Console Body */}
          <motion.div
            ref={containerRef}
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="relative w-full max-w-xl bg-sys-surface border border-sys-border rounded-2xl shadow-2xl overflow-hidden flex flex-col p-4 max-h-[480px]"
          >
            {/* Standard input field custom wrapper */}
            <Input
              ref={inputRef}
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              placeholder="Search conversations, keywords, or systemic facts..."
              leftIcon={<Search className="w-4 h-4 text-sys-accent" />}
              className="py-3 pl-10"
            />

            {/* Quick indicators status bar */}
            {query.trim() === "" && (
              <div className="py-8 flex flex-col items-center justify-center gap-2.5 text-center px-4">
                <Search className="w-8 h-8 text-sys-border/75" />
                <span className="text-xs font-medium text-sys-text-high">Awaiting Search Request</span>
                <p className="text-[10px] text-sys-text-muted leading-relaxed max-w-xs">
                  Type any title, diagnostic topic, or contextual query keyword to sweep through saved records.
                </p>
              </div>
            )}

            {/* Results streaming matrix */}
            {query.trim() !== "" && (
              <div className="mt-4 flex-grow overflow-y-auto pr-1">
                <div className="text-[10px] uppercase font-mono tracking-wider text-sys-text-muted mb-2 font-bold px-1 select-none">
                  Matching Conversations ({filteredChats.length})
                </div>

                {filteredChats.length === 0 ? (
                  <div className="py-8 flex flex-col items-center justify-center gap-1.5 text-center">
                    <MessageSquare className="w-6 h-6 text-sys-border/50" />
                    <span className="text-xs text-sys-text-muted">No systemic records found</span>
                  </div>
                ) : (
                  <div className="space-y-1" role="listbox">
                    {filteredChats.map((chat, idx) => {
                      const isSelected = idx === selectedIndex;
                      return (
                        <button
                          key={chat.id}
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            onSelectChat(chat.id);
                            onClose();
                          }}
                          className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer text-left ${
                            isSelected 
                              ? "bg-sys-bg border-sys-accent/40 text-sys-text-high" 
                              : "bg-transparent border-transparent text-sys-text-muted hover:text-sys-text-high hover:bg-sys-bg/40"
                          }`}
                        >
                          <div className="flex items-center gap-3 truncate">
                            <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-sys-accent" : "text-sys-border"}`} />
                            <div className="flex flex-col truncate">
                              <span className="text-xs font-semibold">{chat.title || "Untitled Conversation"}</span>
                              <span className="text-[10px] text-sys-text-muted truncate mt-0.5 max-w-[320px]">
                                {chat.messages[chat.messages.length - 1]?.content || "Empty chat buffer."}
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 shrink-0 select-none">
                            <Badge variant={isSelected ? "accent" : "neutral"} size="sm">
                              {chat.messages.length} msgs
                            </Badge>
                            {isSelected && (
                              <CornerDownLeft className="w-3.5 h-3.5 text-sys-accent animate-pulse" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Bottom Keyboard Hotkeys hint panel */}
            <div className="flex items-center justify-between border-t border-sys-border/50 pt-3.5 mt-3 text-[9px] text-sys-text-muted font-mono select-none">
              <div className="flex gap-2">
                <span><kbd className="bg-sys-bg px-1.5 py-0.5 rounded-sm border border-sys-border">↓↑</kbd> Navigate</span>
                <span><kbd className="bg-sys-bg px-1.5 py-0.5 rounded-sm border border-sys-border">Enter</kbd> Route</span>
              </div>
              <div>
                <span><kbd className="bg-sys-bg px-1.5 py-0.5 rounded-sm border border-sys-border">ESC</kbd> Close</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
