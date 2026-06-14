import React, { useEffect } from "react";
import { X, CheckCircle2, AlertTriangle, AlertCircle, Info } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../../lib/utils";

export type ToastType = "success" | "error" | "warning" | "info";

export interface ToastProps {
  id: string;
  message: string;
  type?: ToastType;
  duration?: number; // ms before auto-close
  onClose: (id: string) => void;
  className?: string;
}

export const Toast: React.FC<ToastProps> = ({
  id,
  message,
  type = "info",
  duration = 4000,
  onClose,
  className,
}) => {
  // Setup auto-close timer
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => onClose(id), duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
    info: <Info className="w-4 h-4 text-sys-accent shrink-0" />,
  };

  const borderColors = {
    success: "border-emerald-500/20 bg-sys-surface shadow-[0_4px_20px_-4px_rgba(16,185,129,0.15)]",
    error: "border-red-500/20 bg-sys-surface shadow-[0_4px_20px_-4px_rgba(239,68,68,0.15)]",
    warning: "border-amber-500/20 bg-sys-surface shadow-[0_4px_20px_-4px_rgba(245,158,11,0.15)]",
    info: "border-sys-accent/20 bg-sys-surface shadow-[0_4px_20px_-4px_rgba(0,240,255,0.15)]",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 12, scale: 0.95 }}
      transition={{ type: "spring", damping: 25, stiffness: 350 }}
      layout
      className={cn(
        "flex items-center gap-3 w-full max-w-sm px-4.5 py-3 rounded-xl border z-50 text-xs font-sans text-sys-text-high select-none",
        borderColors[type],
        className
      )}
    >
      {icons[type]}

      <div className="flex-1 font-medium leading-relaxed pr-2">
        {message}
      </div>

      <button
        type="button"
        onClick={() => onClose(id)}
        className="p-1 hover:bg-sys-bg text-sys-text-muted hover:text-sys-text-high rounded-lg transition-all cursor-pointer"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
};

// Simple context-free wrapper helper to stack multiple toaster notifications
export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onRemove: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onRemove }) => {
  return (
    <div className="fixed top-6 right-6 z-50 flex flex-col gap-2.5 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <Toast
              id={toast.id}
              message={toast.message}
              type={toast.type}
              onClose={onRemove}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};
