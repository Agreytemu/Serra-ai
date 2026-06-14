/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Search, MessageSquare, ArrowRight, CornerDownRight, Sparkles } from "lucide-react";
import { Chat, Message } from "../types";

interface SearchViewProps {
  chats: Chat[];
  onSelectChat: (chatId: string) => void;
}

interface SearchResult {
  chat: Chat;
  message: Message;
  index: number;
}

export default function SearchView({ chats, onSelectChat }: SearchViewProps) {
  const [query, setQuery] = useState("");

  const searchResults: SearchResult[] = [];
  if (query.trim().length >= 2) {
    chats.forEach((chat) => {
      chat.messages.forEach((msg, idx) => {
        if (msg.content.toLowerCase().includes(query.toLowerCase())) {
          searchResults.push({
            chat,
            message: msg,
            index: idx
          });
        }
      });
    });
  }

  return (
    <div id="search-view-panel" className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto h-full overflow-y-auto">
      <div className="border-b border-sys-border pb-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-sys-text-high">Global Neural Search</h2>
        <p className="text-xs text-sys-text-muted mt-0.5">Scour text queries globally across prompt blocks and code buffers</p>
      </div>

      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sys-text-muted">
          <Search className="w-4 h-4" />
        </span>
        <input 
          id="global-query-search-input"
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type query search index (e.g. 'glow', 'TypeScript', 'visuals')..."
          className="w-full pl-10 pr-4 py-3 bg-sys-surface border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-xs text-sys-text-high transition-all"
        />
      </div>

      {query.trim().length < 2 ? (
        <div className="text-center p-12 bg-sys-surface/20 border border-sys-border rounded-2xl max-w-lg mx-auto space-y-3">
          <MessageSquare className="w-8 h-8 text-sys-text-muted mx-auto animate-pulse" />
          <h3 className="text-sm font-semibold text-sys-text-high">Awaiting Search Index...</h3>
          <p className="text-xs text-sys-text-muted leading-relaxed">
            Enter at least two letters to trigger instant filtering. TOTOO will index messages, text files, and assistant scripts instantly.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-sys-accent font-mono uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Found {searchResults.length} Match Nodes
          </div>

          <div className="space-y-3">
            {searchResults.length === 0 ? (
              <div className="text-center p-10 bg-sys-surface/10 border border-dashed border-sys-border rounded-xl">
                <p className="text-xs text-sys-text-muted">No occurrences found for key phrase "{query}". Try checking text casing or prompt dates.</p>
              </div>
            ) : (
              searchResults.map((res, idx) => {
                const text = res.message.content;
                const matchIndex = text.toLowerCase().indexOf(query.toLowerCase());
                const previewStart = Math.max(0, matchIndex - 40);
                const previewEnd = Math.min(text.length, matchIndex + query.length + 60);
                const previewText = text.slice(previewStart, previewEnd);

                return (
                  <div 
                    key={`${res.chat.id}-msg-${idx}`}
                    className="p-4 rounded-xl border border-sys-border bg-sys-surface/30 hover:bg-sys-surface hover:border-sys-accent/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left"
                  >
                    <div className="space-y-2 flex-grow min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-mono bg-sys-card border border-sys-border py-0.5 px-2 rounded font-semibold text-sys-purple">
                          {res.message.role === "assistant" || res.message.role === "model" ? "TOTOO" : "User"}
                        </span>
                        <span className="text-xs font-semibold text-sys-text-high truncate">{res.chat.title}</span>
                      </div>
                      
                      <div className="flex items-start gap-1.5 text-xs text-sys-text-muted pl-2 border-l-2 border-sys-border">
                        <CornerDownRight className="w-3.5 h-3.5 text-sys-accent shrink-0 mt-0.5" />
                        <p className="italic font-mono leading-relaxed truncate max-w-xl">
                          ...{previewText.replace(new RegExp(query, "gi"), (match) => `**${match}**`)}...
                        </p>
                      </div>
                    </div>

                    <button 
                      onClick={() => onSelectChat(res.chat.id)}
                      className="px-4 py-2 bg-sys-surface hover:bg-sys-card border border-sys-border hover:border-sys-accent/40 rounded-lg text-xs font-medium text-sys-text-high text-center shrink-0 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      Restore Context <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
