import React from "react";
import { cn } from "../../lib/utils";

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ className, label, error, helperText, id, rows = 4, ...props }, ref) => {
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
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          aria-invalid={!!error}
          aria-describedby={cn(
            error ? errorId : undefined,
            helperText ? helperId : undefined
          )}
          className={cn(
            "w-full bg-sys-bg border border-sys-border rounded-xl text-xs text-sys-text-high placeholder:text-sys-text-muted/45 focus:outline-hidden focus:border-sys-accent/70 focus:ring-1 focus:ring-sys-accent/40 px-4 py-3 transition-all font-sans resize-y",
            error && "border-red-500/50 focus:border-red-500 focus:ring-red-500/20",
            className
          )}
          {...props}
        />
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

TextArea.displayName = "TextArea";
