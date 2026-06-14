import React from "react";
import { cn } from "../../lib/utils";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive" | "purple";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    // Styling states based on custom theme variables of TOTOO AI
    const baseStyles =
      "inline-flex items-center justify-center font-sans font-medium rounded-xl transition-all duration-200 outline-hidden focus-visible:ring-2 focus-visible:ring-sys-accent/60 outline-offset-2 disabled:opacity-50 disabled:pointer-events-none hover:active:scale-98 tracking-wide cursor-pointer";

    const variants = {
      primary:
        "bg-sys-accent text-sys-bg hover:bg-opacity-90 active:bg-opacity-80 font-semibold shadow-[0_2px_12px_-3px_rgba(0,240,255,0.3)]",
      purple:
        "bg-sys-purple text-white hover:bg-opacity-90 active:bg-opacity-80 font-semibold shadow-[0_2px_12px_-3px_rgba(157,78,221,0.3)]",
      secondary:
        "bg-sys-card border border-sys-border text-sys-text-high hover:bg-sys-surface hover:border-sys-text-muted/20",
      outline:
        "bg-transparent border border-sys-border text-sys-text-high hover:bg-sys-surface/50 hover:border-sys-accent/35",
      ghost:
        "bg-transparent text-sys-text-muted hover:text-sys-text-high hover:bg-sys-surface/60",
      destructive:
        "bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-red-300",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-xs gap-1.5 rounded-lg",
      md: "px-4.5 py-2.5 text-xs tracking-wider gap-2",
      lg: "px-6 py-3 text-sm tracking-wider gap-2.5 rounded-2xl",
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0 text-current" aria-hidden="true" />
        ) : (
          leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>
        )}
        <span className="truncate">{children}</span>
        {!isLoading && rightIcon && (
          <span className="shrink-0 flex items-center">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
