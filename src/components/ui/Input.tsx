import React from "react";
import { cn } from "../../lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", label, error, helperText, leftIcon, rightIcon, id, ...props }, ref) => {
    // Unique ID generation fallback if not provided
    const inputId = id || React.useId();
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    return (
      <div className="w-full flex flex-col gap-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[10px] tracking-wider uppercase font-semibold text-sys-text-muted font-mono block select-none"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3 text-sys-text-muted flex items-center justify-center pointer-events-none">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            type={type}
            id={inputId}
            aria-invalid={!!error}
            aria-describedby={cn(
              error ? errorId : undefined,
              helperText ? helperId : undefined
            )}
            className={cn(
              "w-full bg-sys-bg border border-sys-border rounded-xl text-xs text-sys-text-high placeholder:text-sys-text-muted/45 focus:outline-hidden focus:border-sys-accent/70 focus:ring-1 focus:ring-sys-accent/40 transition-all font-sans",
              leftIcon ? "pl-9" : "pl-4",
              rightIcon ? "pr-9" : "pr-4",
              "py-2.5",
              error && "border-red-500/50 focus:border-red-500 focus:ring-red-500/20",
              className
            )}
            {...props}
          />
          {rightIcon && (
            <span className="absolute right-3 text-sys-text-muted flex items-center justify-center">
              {rightIcon}
            </span>
          )}
        </div>
        
        {error ? (
          <p id={errorId} role="alert" className="text-[10px] text-red-400 font-medium">
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-[10px] text-sys-text-muted leading-normal">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
