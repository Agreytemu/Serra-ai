import React, { useState, useRef, useEffect } from "react";
import { LogOut, Settings, User, CreditCard, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import { Avatar } from "../ui/Avatar";
import { Badge } from "../ui/Badge";

export interface ProfileMenuProps {
  onOpenSettings: () => void;
  onOpenProfile: () => void;
}

export const ProfileMenu: React.FC<ProfileMenuProps> = ({ onOpenSettings, onOpenProfile }) => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard accessibility
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const toggleMenu = () => setIsOpen((prev) => !prev);

  if (!user) return null;

  return (
    <div className="relative font-sans text-xs" ref={menuRef}>
      <button
        onClick={toggleMenu}
        className="flex items-center gap-2.5 p-1.5 pr-3 rounded-xl hover:bg-sys-surface/60 border border-transparent hover:border-sys-border transition-all duration-200 outline-hidden focus-visible:ring-2 focus-visible:ring-sys-accent/40 text-left select-none cursor-pointer"
        aria-haspopup="true"
        aria-expanded={isOpen}
        id="profile-menu-button"
      >
        <Avatar src={user.avatar} name={user.name} size="sm" showStatus={true} />
        <div className="hidden md:flex flex-col">
          <span className="font-semibold text-sys-text-high truncate max-w-28 leading-tight">
            {user.name}
          </span>
          <span className="text-[10px] text-sys-text-muted font-mono tracking-wider leading-none">
            {user.tier === "Pro" ? "PRO ACCESS" : `${user.tier.toUpperCase()} TIER`}
          </span>
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="absolute right-0 bottom-full mb-2 w-56 bg-sys-surface border border-sys-border rounded-xl shadow-2xl overflow-hidden z-50 p-1.5 space-y-1"
            role="menu"
            aria-labelledby="profile-menu-button"
          >
            {/* User credentials banner */}
            <div className="px-3 py-2.5 bg-sys-bg/50 border border-sys-border/45 rounded-lg mb-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sys-text-high truncate">{user.name}</span>
                <Badge variant={user.tier === "Pro" ? "accent" : "neutral"} size="sm">
                  {user.tier}
                </Badge>
              </div>
              <p className="text-[10px] text-sys-text-muted truncate mt-0.5">{user.email}</p>
            </div>

            {/* Menu Items */}
            <button
               onClick={() => {
                 setIsOpen(false);
                 onOpenProfile();
               }}
               className="w-full flex items-center gap-2.5 px-3 py-2 text-sys-text-muted hover:text-sys-text-high hover:bg-sys-bg rounded-lg transition-colors cursor-pointer text-left"
               role="menuitem"
            >
              <User className="w-3.5 h-3.5" />
              <span>My Profile</span>
            </button>

            <button
               onClick={() => {
                 setIsOpen(false);
                 onOpenSettings();
               }}
               className="w-full flex items-center gap-2.5 px-3 py-2 text-sys-text-muted hover:text-sys-text-high hover:bg-sys-bg rounded-lg transition-colors cursor-pointer text-left"
               role="menuitem"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Workspace Settings</span>
            </button>

            <div className="h-px bg-sys-border/50 my-1" />

            <button
               onClick={() => {
                 setIsOpen(false);
                 logout();
               }}
               className="w-full flex items-center gap-2.5 px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer text-left font-medium"
               role="menuitem"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
