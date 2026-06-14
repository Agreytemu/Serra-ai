import React, { useEffect } from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "../ui/Button";

export interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ isOpen, onClose, children }) => {
  // Prevent parent body scroll leaks on open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Escape key close hook
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-sys-bg/85 backdrop-blur-md cursor-pointer"
            onClick={onClose}
          />

          {/* Drawer Menu Body */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 24, stiffness: 240 }}
            className="relative w-72 max-w-[85vw] bg-sys-surface border-r border-sys-border h-full flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Top Close trigger row */}
            <div className="h-14 border-b border-sys-border px-4 flex items-center justify-between shrink-0">
              <span className="font-display font-semibold text-xs tracking-wider text-sys-text-high">
                TOTOO AI NAVIGATION
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="p-1.5 rounded-lg text-sys-text-muted hover:text-sys-text-high border border-transparent hover:border-sys-border cursor-pointer"
                aria-label="Close navigation drawer menu"
                leftIcon={<X className="w-4 h-4" />}
              >
                {null}
              </Button>
            </div>

            {/* Injected Content */}
            <div className="flex-1 overflow-y-auto">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
