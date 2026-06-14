import React from "react";
import { cn } from "../../lib/utils";

export interface SwitchProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  description?: string;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ className, checked, onCheckedChange, label, description, disabled, ...props }, ref) => {
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled) return;
      onCheckedChange(!checked);
      props.onClick?.(e);
    };

    return (
      <div className="flex items-center justify-between gap-4 py-1 text-left">
        {(label || description) && (
          <div className="flex flex-col gap-0.5 max-w-[80%]">
            {label && (
              <span className="text-xs font-semibold text-sys-text-high select-none">
                {label}
              </span>
            )}
            {description && (
              <span className="text-[10px] text-sys-text-muted leading-normal select-none">
                {description}
              </span>
            )}
          </div>
        )}
        <button
          ref={ref}
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          onClick={handleClick}
          className={cn(
            "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-all duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-sys-accent/55 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none",
            checked ? "bg-sys-accent" : "bg-sys-border/70 border border-sys-border",
            className
          )}
          {...props}
        >
          <span
            className={cn(
              "pointer-events-none block h-3.5 w-3.5 rounded-full bg-white shadow-lg transition-transform duration-200",
              checked 
                ? "translate-x-4.5 bg-sys-bg" 
                : "translate-x-1 bg-sys-text-muted"
            )}
          />
        </button>
      </div>
    );
  }
);

Switch.displayName = "Switch";
