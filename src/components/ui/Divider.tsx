import React from "react";
import { cn } from "../../lib/utils";

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  label?: string;
}

export const Divider = React.forwardRef<HTMLDivElement, DividerProps>(
  ({ className, orientation = "horizontal", label, ...props }, ref) => {
    if (orientation === "vertical") {
      return (
        <div
          ref={ref}
          className={cn("h-full w-px bg-sys-border shrink-0 self-stretch", className)}
          {...props}
        />
      );
    }

    return (
      <div
        ref={ref}
        className={cn("w-full flex items-center select-none py-3", className)}
        {...props}
      >
        <div className="flex-grow h-px bg-sys-border" />
        {label && (
          <span className="px-3.5 text-[9px] tracking-widest font-semibold uppercase text-sys-text-muted font-mono shrink-0">
            {label}
          </span>
        )}
        <div className="flex-grow h-px bg-sys-border" />
      </div>
    );
  }
);

Divider.displayName = "Divider";
