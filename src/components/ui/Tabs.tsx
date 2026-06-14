import React from "react";
import { cn } from "../../lib/utils";

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: "solid" | "underline";
  className?: string;
  tabClassName?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  variant = "solid",
  className,
  tabClassName,
}) => {
  return (
    <div
      role="tablist"
      className={cn(
        "flex w-full select-none",
        variant === "solid" && "bg-sys-bg border border-sys-border rounded-xl p-1 gap-1",
        variant === "underline" && "border-b border-sys-border gap-6 pb-px",
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.id}`}
            id={`tab-${tab.id}`}
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex-1 flex items-center justify-center font-sans text-xs tracking-wide font-medium py-2 px-3 rounded-lg cursor-pointer transition-all focus:outline-hidden",
              variant === "solid" && "text-sys-text-muted hover:text-sys-text-high",
              variant === "solid" && isActive && "bg-sys-card text-sys-text-high border border-sys-border/20 font-semibold shadow-xs",
              variant === "solid" && !isActive && "hover:bg-sys-surface/40",
              variant === "underline" && "flex-none rounded-none border-b-2 border-transparent pb-3.5 px-1 hover:text-sys-text-high",
              variant === "underline" && isActive && "border-sys-accent text-sys-text-high font-semibold",
              variant === "underline" && !isActive && "text-sys-text-muted",
              tabClassName
            )}
          >
            {tab.icon && <span className="mr-2 shrink-0">{tab.icon}</span>}
            <span className="truncate">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
