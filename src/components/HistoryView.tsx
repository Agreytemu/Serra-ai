/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { MessageSquare, Calendar, ChevronRight, Trash2, Search, Award } from "lucide-react";
import { Chat } from "../types";

interface HistoryViewProps {
  chats: Chat[];
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
}

export default function HistoryView({ chats, onSelectChat, onDeleteChat }: HistoryViewProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredHistory = chats.filter((c) => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.messages.some((m) => m.content.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div id="history-view-catalog" className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto h-full overflow-y-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sys-border pb-6">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-sys-text-high">Archive Records Index</h2>
          <p className="text-xs text-sys-text-muted mt-0.5">Select and re-evaluate prior conversation nodes</p>
        </div>
        
        {/* Simple analytics cards */}
        <div className="flex items-center gap-4">
          <div className="px-4 py-2 rounded-xl bg-sys-surface border border-sys-border text-center">
            <div className="text-xs text-sys-accent font-bold font-mono">{chats.length}</div>
            <div className="text-[10px] text-sys-text-muted">Total Nodes</div>
          </div>
          <div className="px-4 py-2 rounded-xl bg-sys-surface border border-sys-border text-center">
            <div className="text-xs text-sys-purple font-bold font-mono">
              {chats.reduce((acc, current) => acc + current.messages.length, 0)}
            </div>
            <div className="text-[10px] text-sys-text-muted">Total Speeches</div>
          </div>
        </div>
      </div>

      {/* Instant filter bar */}
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sys-text-muted">
          <Search className="w-4 h-4" />
        </span>
        <input 
          id="history-search-input"
          type="text" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter history log by titles or prompt keywords..."
          className="w-full pl-10 pr-4 py-3 bg-sys-surface border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-xs text-sys-text-high font-sans transition-all"
        />
      </div>

      {/* Grid listing */}
      <div className="space-y-3.5">
        {filteredHistory.length === 0 ? (
          <div className="text-center p-12 border border-dashed border-sys-border rounded-xl">
            <MessageSquare className="w-8 h-8 mx-auto text-sys-text-muted mb-3.5" />
            <h3 className="text-sm font-semibold text-sys-text-high">No historical folders matched</h3>
            <p className="text-xs text-sys-text-muted mt-1 max-w-xs mx-auto">Either you have no saved session data or the keywords search returned empty. Try typing an active greeting prompt.</p>
          </div>
        ) : (
          filteredHistory.map((c) => {
            const hasMessages = c.messages.length > 0;
            const lastExcerpt = hasMessages ? c.messages[c.messages.length - 1].content : "No prompts exchanged yet.";
            
            return (
              <div 
                key={c.id}
                className="p-4 rounded-xl border border-sys-border bg-sys-surface/40 hover:bg-sys-surface hover:border-sys-accent/30 transition-all flex items-center justify-between gap-4 group"
              >
                <div 
                  onClick={() => onSelectChat(c.id)}
                  className="flex-grow cursor-pointer text-left min-w-0"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <MessageSquare className="w-4 h-4 text-sys-accent shrink-0" />
                    <h3 className="font-semibold text-sm text-sys-text-high truncate group-hover:text-sys-accent transition-colors">
                      {c.title}
                    </h3>
                    <span className="text-[9px] text-sys-text-muted font-mono flex items-center gap-1 bg-sys-bg px-2 py-0.5 rounded border border-sys-border shrink-0 ml-2">
                      <Calendar className="w-3 h-3" /> {c.lastUpdatedAt}
                    </span>
                  </div>
                  
                  <p className="text-xs text-sys-text-muted truncate max-w-xl pr-4">
                    {lastExcerpt}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    id={`history-delete-btn-${c.id}`}
                    onClick={() => onDeleteChat(c.id)}
                    className="p-2 text-sys-text-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                    title="Delete conversation node"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => onSelectChat(c.id)}
                    className="p-2 text-sys-text-muted hover:text-sys-accent group-hover:translate-x-0.5 transition-all rounded-lg cursor-pointer"
                    title="Restore active session"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
