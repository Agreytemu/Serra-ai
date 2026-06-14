import React, { useState } from "react";
import { cn } from "../../lib/utils";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  name?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showStatus?: boolean;
  statusColor?: string; // Tailwind bg-class e.g. "bg-emerald-500"
}

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, name = "User", size = "md", showStatus = false, statusColor = "bg-emerald-400", ...props }, ref) => {
    const [imageError, setImageError] = useState(false);

    // Derive display initials (e.g. "John Doe" -> "JD", "alex@totoo.ai" -> "AL")
    const getInitials = (userName: string) => {
      const cleaned = userName.trim();
      if (!cleaned) return "??";
      const parts = cleaned.split(/\s+/);
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      if (cleaned.includes("@")) {
        return cleaned.substring(0, 2).toUpperCase();
      }
      return cleaned.substring(0, Math.min(2, cleaned.length)).toUpperCase();
    };

    const sizes = {
      sm: "w-7 h-7 text-[10px]",
      md: "w-9 h-9 text-xs",
      lg: "w-12 h-12 text-sm",
      xl: "w-16 h-16 text-lg font-semibold",
    };

    const statusSizes = {
      sm: "w-2 h-2",
      md: "w-2.5 h-2.5",
      lg: "w-3 h-3",
      xl: "w-4 h-4 border-2",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "relative flex items-center justify-center shrink-0 rounded-xl select-none font-sans font-medium",
          sizes[size],
          className
        )}
        {...props}
      >
        {src && !imageError ? (
          <img
            src={src}
            alt={name}
            onError={() => setImageError(true)}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover rounded-xl"
          />
        ) : (
          <div
            className={cn(
              "w-full h-full flex items-center justify-center rounded-xl font-mono text-sys-accent font-bold border border-sys-accent/20 bg-gradient-to-tr from-sys-accent/10 to-sys-purple/5"
            )}
          >
            {getInitials(name)}
          </div>
        )}

        {showStatus && (
          <span
            className={cn(
              "absolute -bottom-0.5 -right-0.5 rounded-full border border-sys-bg ring-2 ring-sys-bg",
              statusColor,
              statusSizes[size]
            )}
            style={{ transform: "translate(20%, 20%)" }}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = "Avatar";
