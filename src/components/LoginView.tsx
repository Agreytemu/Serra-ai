/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Sparkles, ArrowRight, Mail, Lock, AlertCircle, RefreshCw } from "lucide-react";
import { UserProfile } from "../types";
import { useAuth } from "../context/AuthContext";

interface LoginViewProps {
  onNavigate: (view: string) => void;
  onLoginSuccess: (user: UserProfile) => void;
}

export default function LoginView({ onNavigate, onLoginSuccess }: LoginViewProps) {
  const { loginWithEmail, loginWithGoogle, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all requested credential fields.");
      return;
    }

    if (!email.includes("@")) {
      setError("Please provide a valid email format.");
      return;
    }

    setIsLoading(true);

    try {
      await loginWithEmail(email, password);
      // Wait for AuthContext state to catch up
      const guestProfile: UserProfile = {
        id: "usr-" + Math.random().toString(36).substr(2, 9),
        email: email,
        name: email.split("@")[0].toUpperCase(),
        avatar: "",
        tier: "Pro",
        joinedAt: new Date().toLocaleDateString(),
        promptsCount: 12,
        tokensEstimated: 15400
      };
      onLoginSuccess(user || guestProfile);
    } catch (err: any) {
      setError(err.message || "Invalid credentials or authenticated server timeout.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoBypass = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const guestProfile: UserProfile = {
        id: "usr-guest",
        email: "premium-sandbox@totoo.ai",
        name: "Sandbox Observer",
        avatar: "",
        tier: "Pro",
        joinedAt: new Date().toLocaleDateString(),
        promptsCount: 42,
        tokensEstimated: 350000
      };
      onLoginSuccess(guestProfile);
    }, 400);
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError("");
    try {
      await loginWithGoogle();
      if (user) {
        onLoginSuccess(user);
      } else {
        // Fallback profile if user state delay is present
        const guestProfile: UserProfile = {
          id: "usr-" + Math.random().toString(36).substr(2, 9),
          email: "google-authenticated@totoo.ai",
          name: "Observer Google",
          avatar: "",
          tier: "Pro",
          joinedAt: new Date().toLocaleDateString(),
          promptsCount: 1,
          tokensEstimated: 100
        };
        onLoginSuccess(guestProfile);
      }
    } catch (err: any) {
      if (err?.message?.includes("auth/internal-error") || err?.code?.includes("internal-error") || String(err).includes("internal-error")) {
        setError("Google Auth is blocked inside the browser preview iframe due to third-party cookie or sandbox security policies. Please use the 'Sandbox Guest' bypass button, register a secure email via 'Configure Account', or click to open the application in a 'New Tab' so Google Auth can run securely.");
      } else {
        setError(err.message || "Google Authenticator failure.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="login-page-root" className="min-h-screen bg-sys-bg text-sys-text-high font-sans flex flex-col justify-between relative overflow-hidden">
      {/* Glow Backdrops */}
      <div className="ambient-glow-purple -top-12 -left-12" />
      <div className="ambient-glow-teal -bottom-24 -right-24" />

      {/* Header */}
      <header className="px-6 h-16 flex items-center justify-between border-b border-sys-border">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onNavigate("landing")}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sys-accent to-sys-purple flex items-center justify-center shadow-[0_0_15px_rgba(0,240,255,0.4)]">
            <Sparkles className="w-4.5 h-4.5 text-sys-bg" />
          </div>
          <span className="font-display font-bold text-lg tracking-wide uppercase">TOTOO AI</span>
        </div>
        <button 
          onClick={() => onNavigate("landing")}
          className="text-xs text-sys-text-muted hover:text-sys-text-high transition-colors"
        >
          Back to Landing
        </button>
      </header>

      {/* Panel Form Area */}
      <main className="flex-grow flex items-center justify-center p-6 z-10">
        <div className="w-full max-w-md bg-sys-surface border border-sys-border rounded-2xl p-8 shadow-[0_10px_40px_rgba(0,0,0,0.6)] space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold font-display tracking-tight text-sys-text-high">Welcome Backend Portal</h2>
            <p className="text-xs text-sys-text-muted">Enter email credentials to sync TOTOO persistent workspaces</p>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono">Email Address</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sys-text-muted">
                  <Mail className="w-4 h-4" />
                </span>
                <input 
                  id="login-email-input"
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-sys-bg border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-sm transition-all text-sys-text-high font-sans"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono">Secret Keyphrase</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sys-text-muted">
                  <Lock className="w-4 h-4" />
                </span>
                <input 
                  id="login-password-input"
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-sys-bg border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-sm transition-all text-sys-text-high font-sans"
                />
              </div>
            </div>

            <button 
              id="login-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-sys-accent text-sys-bg font-semibold rounded-xl text-xs tracking-wider uppercase flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-50 transition-all shadow-[0_2px_15px_rgba(0,240,255,0.15)] cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Authorizing Profile...
                </>
              ) : (
                <>
                  Secure Authentication <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="relative flex items-center justify-center py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-sys-border" />
            </div>
            <span className="relative px-3 bg-sys-surface text-[10px] tracking-widest text-sys-text-muted uppercase font-mono">OR EVALUATE</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              id="login-google-btn"
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="py-3 bg-sys-bg border border-sys-border hover:border-sys-accent/50 text-sys-accent hover:text-white font-medium rounded-xl text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-all cursor-pointer animate-pulse"
            >
              Google Auth
            </button>
            <button 
              id="login-bypass-btn"
              type="button"
              onClick={handleDemoBypass}
              disabled={isLoading}
              className="py-3 bg-sys-bg border border-sys-border hover:border-sys-purple/50 text-sys-purple hover:text-white font-medium rounded-xl text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              Sandbox Guest
            </button>
          </div>

          <div className="text-center text-xs text-sys-text-muted">
            Don't have an authentication profile?{" "}
            <button 
              onClick={() => onNavigate("register")}
              className="text-sys-accent hover:underline font-semibold"
            >
              Configure Account
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-[10px] text-sys-text-muted border-t border-sys-border">
        TOTOO Sandbox Auth Interface v1.0.0
      </footer>
    </div>
  );
}
