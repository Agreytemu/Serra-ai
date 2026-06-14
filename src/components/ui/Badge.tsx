import React from "react";
import { cn } from "../../lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "neutral" | "accent" | "purple" | "success" | "warning" | "danger";
  size?: "sm" | "md";
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "neutral", size = "md", ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center font-mono font-bold tracking-wider uppercase rounded-md border select-none transition-all";

    const variants = {
      neutral:
        "bg-sys-surface/60 border-sys-border text-sys-text-muted",
      accent:
        "bg-sys-accent/10 border-sys-accent/25 text-sys-accent",
      purple:
        "bg-sys-purple/10 border-sys-purple/25 text-sys-purple",
      success:
        "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
      warning:
        "bg-amber-500/10 border-amber-500/20 text-amber-400",
      danger:
        "bg-red-500/10 border-red-500/20 text-red-400",
    };

    const sizes = {
      sm: "px-1.5 py-0.5 text-[8px]",
      md: "px-2 py-0.75 text-[9px] rounded-lg",
    };

    return (
      <span
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);

Badge.displayName = "Badge";
