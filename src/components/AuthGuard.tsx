/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Sparkles } from "lucide-react";

interface AuthGuardProps {
  children: React.ReactNode;
  fallbackView?: string;
  onRedirect?: (view: string) => void;
}

export default function AuthGuard({ children, fallbackView = "landing", onRedirect }: AuthGuardProps) {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user && onRedirect) {
      onRedirect(fallbackView);
    }
  }, [user, loading, fallbackView, onRedirect]);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-sys-bg flex flex-col items-center justify-center space-y-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-xl border border-sys-accent/30 flex items-center justify-center animate-pulse">
            <Sparkles className="w-5 h-5 text-sys-accent animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div className="absolute inset-0 w-12 h-12 rounded-xl border border-t-sys-accent border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        </div>
        <div className="space-y-1 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-sys-text-high">Verifying credentials</p>
          <p className="text-[10px] text-sys-text-muted font-mono">Syncing neural identity keys...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
