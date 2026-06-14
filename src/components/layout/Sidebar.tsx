import React from "react";
import { MessageSquare, Plus, Trash2, ShieldCheck, Sparkles, Database, BarChart3 } from "lucide-react";
import { Chat } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";

export interface SidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
}) => {
  const { user } = useAuth();

  return (
    <aside className="w-72 bg-sys-surface border-r border-sys-border h-full flex flex-col font-sans z-20">
      {/* Sidebar header */}
      <div className="p-4 border-b border-sys-border shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-sys-accent shadow-[0_0_10px_2px_rgba(0,240,255,0.4)]" />
          <h1 className="font-display font-display text-xs tracking-widest uppercase font-black text-sys-text-high">
            TOTOO CORE GATEWAY
          </h1>
        </div>
        <Badge variant="accent" size="sm">
          {user?.tier || "FREE"}
        </Badge>
      </div>

      {/* New chat initiator action button */}
      <div className="p-4 shrink-0">
        <Button
          id="sidebar-new-chat-btn"
          variant="purple"
          className="w-full text-xs py-3 font-bold rounded-xl flex items-center justify-center gap-2"
          onClick={onNewChat}
          leftIcon={<Plus className="w-4 h-4 shrink-0" />}
        >
          Initialize Workspace
        </Button>
      </div>

      {/* Scrollable conversation listings list */}
      <div className="flex-1 overflow-y-auto px-3 space-y-1 pb-4">
        {chats.length === 0 ? (
          <div className="py-8 text-center text-sys-text-muted px-4 space-y-1.5 select-none">
            <MessageSquare className="w-6 h-6 text-sys-border/60 mx-auto" />
            <span className="text-[11px] font-semibold text-sys-text-high block">No active folders</span>
            <p className="text-[10px] text-sys-text-muted leading-relaxed">
              Start your first session by using the compilation button above.
            </p>
          </div>
        ) : (
          <div role="list" className="space-y-0.5">
            {chats.map((chat) => {
              const isActive = chat.id === activeChatId;

              return (
                <div
                  key={chat.id}
                  role="listitem"
                  className={`group relative flex items-center justify-between p-2.5 rounded-xl transition-all ${
                    isActive
                      ? "bg-sys-bg border border-sys-accent/20 text-sys-text-high"
                      : "bg-transparent border border-transparent text-sys-text-muted hover:text-sys-text-high hover:bg-sys-bg/30"
                  }`}
                >
                  <button
                    onClick={() => onSelectChat(chat.id)}
                    className="flex-1 flex items-center gap-2.5 text-left truncate cursor-pointer outline-hidden focus-visible:ring-1 focus-visible:ring-sys-accent/50 rounded-lg min-w-0"
                  >
                    <MessageSquare
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? "text-sys-accent animate-pulse" : "text-sys-border"
                      }`}
                    />
                    <div className="flex flex-col truncate min-w-0">
                      <span className="text-xs font-semibold truncate leading-normal">
                        {chat.title || "Untitled Conversation"}
                      </span>
                      <span className="text-[9px] text-sys-text-muted font-mono whitespace-nowrap">
                        {chat.lastUpdatedAt || "Recently active"}
                      </span>
                    </div>
                  </button>

                  {/* Immediate delete target action button with full visibility on focus/hover */}
                  <button
                    id={`sidebar-delete-chat-${chat.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(chat.id);
                    }}
                    className={`p-1.5 text-sys-text-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100 focus-visible:opacity-100 transition-all cursor-pointer`}
                    title="Purge session from database"
                    aria-label={`Delete conversation ${chat.title || "Untitled"}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Account statistics accounting block */}
      {user && (
        <div className="p-4 border-t border-sys-border bg-sys-bg/25 space-y-3 shrink-0 text-left select-none">
          <div className="text-[10px] uppercase font-mono tracking-wider text-sys-text-muted font-bold flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-sys-accent shrink-0" />
            <span>Usage Accounting</span>
          </div>

          <div className="space-y-2 rounded-xl p-3 bg-sys-bg/60 border border-sys-border/50 text-[10px]">
            {/* Prompts sent counter */}
            <div className="flex items-center justify-between">
              <span className="text-sys-text-muted flex items-center gap-1.5 font-mono">
                <Sparkles className="w-3 h-3 text-sys-accent shrink-0" /> PROM CONTS
              </span>
              <span className="font-semibold font-mono text-sys-text-high">
                {user.promptsCount}
              </span>
            </div>

            {/* Simulated telemetry tracking budget estimated tokens constraint */}
            <div className="flex items-center justify-between">
              <span className="text-sys-text-muted flex items-center gap-1.5 font-mono">
                <Database className="w-3 h-3 text-sys-purple shrink-0" /> TKN ESTM
              </span>
              <span className="font-semibold font-mono text-sys-text-high">
                {user.tokensEstimated.toLocaleString()}
              </span>
            </div>
            
            <div className="w-full bg-sys-border h-1 rounded-full overflow-hidden mt-1.5">
              <div 
                className="bg-sys-accent h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (user.promptsCount / 100) * 100)}%` }}
              />
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 text-[9px] text-sys-text-muted font-mono leading-none">
            <ShieldCheck className="w-3.5 h-3.5 text-sys-accent" />
            <span>Guaranteed TLS Encryption</span>
          </div>
        </div>
      )}
    </aside>
  );
};
