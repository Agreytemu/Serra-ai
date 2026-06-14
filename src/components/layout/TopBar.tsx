import React, { useEffect, useState } from "react";
import { Menu, Search, ShieldCheck } from "lucide-react";
import { ProfileMenu } from "./ProfileMenu";
import { Button } from "../ui/Button";

export interface TopBarProps {
  onToggleSidebar: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onToggleSidebar,
  onOpenSearch,
  onOpenSettings,
  onOpenProfile,
}) => {
  const [platform, setPlatform] = useState("Mac");

  // Detect user operating system layout hint for search key label
  useEffect(() => {
    if (typeof window !== "undefined") {
      const userAgent = window.navigator.userAgent.toLowerCase();
      if (!userAgent.includes("mac")) {
        setPlatform("Win");
      }
    }
  }, []);

  // Keyboard shortcut Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleGlobalSearchKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        onOpenSearch();
      }
    };
    window.addEventListener("keydown", handleGlobalSearchKey);
    return () => window.removeEventListener("keydown", handleGlobalSearchKey);
  }, [onOpenSearch]);

  return (
    <header className="h-14 border-b border-sys-border bg-sys-surface/90 backdrop-blur-md px-4 md:px-6 flex items-center justify-between shrink-0 select-none z-30 font-sans">
      {/* Target Logo & Drawer Toggle group */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl text-sys-text-muted hover:text-sys-text-high border border-transparent hover:border-sys-border"
          aria-label="Toggle navigation navigation drawer"
          leftIcon={<Menu className="w-4 h-4" />}
        >
          {null}
        </Button>
        
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-sys-accent shadow-[0_0_10px_2px_rgba(0,240,255,0.4)] animate-pulse" />
          <span className="font-display font-black tracking-wide text-xs text-sys-text-high">
            TOTOO <span className="text-sys-accent">AI</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 border border-emerald-500/10 text-emerald-400 bg-emerald-500/5 rounded-lg text-[8px] tracking-widest uppercase font-mono font-black">
            <ShieldCheck className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
            Active Secure
          </span>
        </div>
      </div>

      {/* Global Interactive Elements */}
      <div className="flex items-center gap-4">
        {/* Synthetic mock search target trigger button */}
        <button
          onClick={onOpenSearch}
          className="hidden sm:flex items-center justify-between gap-4 py-1.5 pl-3 pr-2 bg-sys-bg border border-sys-border hover:border-sys-accent/30 rounded-xl text-[11px] text-sys-text-muted cursor-pointer transition-all w-48 md:w-56"
          aria-label="Open global search search utility"
        >
          <div className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-sys-text-muted/65" />
            <span>Search workspace...</span>
          </div>
          <kbd className="px-1.5 py-0.5 rounded-md text-[8px] tracking-wider uppercase bg-sys-surface border border-sys-border text-sys-text-muted font-mono select-none">
            {platform === "Mac" ? "⌘K" : "Ctrl+K"}
          </kbd>
        </button>

        {/* User profile actions button */}
        <ProfileMenu onOpenSettings={onOpenSettings} onOpenProfile={onOpenProfile} />
      </div>
    </header>
  );
};
