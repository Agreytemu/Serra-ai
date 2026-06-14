import React from "react";
import { cn } from "../../lib/utils";

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  color?: "accent" | "purple" | "current" | "high";
}

export const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ className, size = "md", color = "accent", ...props }, ref) => {
    const sizes = {
      xs: "w-3 h-3 border",
      sm: "w-4 h-4 border-2",
      md: "w-6 h-6 border-2",
      lg: "w-8 h-8 border-3",
      xl: "w-12 h-12 border-3",
    };

    const colors = {
      accent: "border-sys-accent/20 border-t-sys-accent",
      purple: "border-sys-purple/20 border-t-sys-purple",
      current: "border-current/20 border-t-current",
      high: "border-sys-text-high/20 border-t-sys-text-high",
    };

    return (
      <span
        ref={ref}
        role="status"
        aria-label="Loading..."
        className={cn(
          "inline-block rounded-full animate-spin",
          sizes[size],
          colors[color],
          className
        )}
        {...props}
      >
        <span className="sr-only">Loading...</span>
      </span>
    );
  }
);

Spinner.displayName = "Spinner";
