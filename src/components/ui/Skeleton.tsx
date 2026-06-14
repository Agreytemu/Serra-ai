import React from "react";
import { cn } from "../../lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "rectangular" | "circular";
}

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, variant = "rectangular", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "animate-pulse bg-sys-border/35 rounded-xl",
          variant === "text" && "h-3 w-5/6 my-1.5 rounded-sm",
          variant === "circular" && "rounded-full shrink-0",
          className
        )}
        {...props}
      />
    );
  }
);

Skeleton.displayName = "Skeleton";
