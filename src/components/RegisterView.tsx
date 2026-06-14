/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Sparkles, ArrowRight, User, Mail, Lock, ShieldCheck, RefreshCw } from "lucide-react";
import { UserProfile } from "../types";
import { useAuth } from "../context/AuthContext";

interface RegisterViewProps {
  onNavigate: (view: string) => void;
  onRegisterSuccess: (user: UserProfile) => void;
}

export default function RegisterView({ onNavigate, onRegisterSuccess }: RegisterViewProps) {
  const { registerWithEmail, user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tier, setTier] = useState<"Free" | "Pro" | "Enterprise">("Pro");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password) {
      setError("Please fill out all registration configuration fields.");
      return;
    }

    if (!email.includes("@")) {
      setError("Please provide a valid email format.");
      return;
    }

    setIsLoading(true);

    try {
      await registerWithEmail(email, password, name);
      const newProfile: UserProfile = {
        id: "usr-" + Math.random().toString(36).substr(2, 9),
        email: email,
        name: name.toUpperCase(),
        avatar: "",
        tier: tier,
        joinedAt: new Date().toLocaleDateString(),
        promptsCount: 0,
        tokensEstimated: 0
      };
      onRegisterSuccess(user || newProfile);
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try a stronger password or different email.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="register-page-root" className="min-h-screen bg-sys-bg text-sys-text-high font-sans flex flex-col justify-between relative overflow-hidden">
      {/* Decorative vectors */}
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
          onClick={() => onNavigate("login")}
          className="text-xs text-sys-text-muted hover:text-sys-text-high transition-colors"
        >
          Already registered? Sign In
        </button>
      </header>

      {/* Main Board Form */}
      <main className="flex-grow flex items-center justify-center p-6 z-10">
        <div className="w-full max-w-lg bg-sys-surface border border-sys-border rounded-2xl p-8 shadow-[0_10px_40px_rgba(0,0,0,0.6)] space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold font-display tracking-tight text-sys-text-high">Architect Your Profile</h2>
            <p className="text-xs text-sys-text-muted">Register to spin up standalone persistent sessions and configure custom AI prompts</p>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-xs flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono">User Handle / Nickname</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sys-text-muted">
                    <User className="w-4 h-4" />
                  </span>
                  <input 
                    id="register-name-input"
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Observer-01"
                    className="w-full pl-10 pr-4 py-2.5 bg-sys-bg border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-sm transition-all text-sys-text-high font-sans"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono">Mail Address</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sys-text-muted">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input 
                    id="register-email-input"
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="design@totoo.ai"
                    className="w-full pl-10 pr-4 py-2.5 bg-sys-bg border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-sm transition-all text-sys-text-high font-sans"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono">Authorize Secret Passphrase</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sys-text-muted">
                  <Lock className="w-4 h-4" />
                </span>
                <input 
                  id="register-password-input"
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-sys-bg border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-sm transition-all text-sys-text-high font-sans"
                />
              </div>
            </div>

            {/* Selector package tiers */}
            <div className="space-y-2">
              <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono">Choose Service Level Core</label>
              <div className="grid grid-cols-3 gap-3">
                
                <button
                  id="tier-free-btn"
                  type="button"
                  onClick={() => setTier("Free")}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${tier === "Free" ? "bg-sys-bg border-sys-accent/60 shadow-[0_0_10px_rgba(0,240,255,0.1)]" : "bg-sys-bg border-sys-border hover:border-sys-card"}`}
                >
                  <div className="text-[11px] font-bold text-sys-text-high">Free Stream</div>
                  <div className="text-[9px] text-sys-text-muted mt-0.5">Basic chat rates</div>
                </button>

                <button
                  id="tier-pro-btn"
                  type="button"
                  onClick={() => setTier("Pro")}
                  className={`p-3 rounded-xl border relative text-left transition-all cursor-pointer ${tier === "Pro" ? "bg-sys-bg border-sys-purple/60 shadow-[0_0_10px_rgba(157,78,221,0.1)]" : "bg-sys-bg border-sys-border hover:border-sys-card"}`}
                >
                  <span className="absolute -top-1.5 right-1.5 bg-sys-purple text-white text-[7px] font-bold uppercase px-1 py-0.2 rounded">POPULAR</span>
                  <div className="text-[11px] font-bold text-sys-percent bg-gradient-to-r from-sys-accent to-sys-purple bg-clip-text text-transparent">Pro Catalyst</div>
                  <div className="text-[9px] text-sys-text-muted mt-0.5">High limits + Memory</div>
                </button>

                <button
                  id="tier-enterprise-btn"
                  type="button"
                  onClick={() => setTier("Enterprise")}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${tier === "Enterprise" ? "bg-sys-bg border-sys-purple/60" : "bg-sys-bg border-sys-border hover:border-sys-card"}`}
                >
                  <div className="text-[11px] font-bold text-sys-text-high">Enterprise</div>
                  <div className="text-[9px] text-sys-text-muted mt-0.5">Custom nodes</div>
                </button>

              </div>
            </div>

            <div className="flex items-center gap-2 p-3.5 bg-sys-bg border border-sys-border rounded-xl">
              <ShieldCheck className="w-4 h-4 text-sys-accent shrink-0" />
              <p className="text-[10px] text-sys-text-muted leading-relaxed">
                By forming this TOTOO account, sandbox storage metrics will persist to the browser's safe client structure to keep session layouts cached.
              </p>
            </div>

            <button 
              id="register-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-gradient-to-r from-sys-accent to-sys-purple text-sys-bg font-bold rounded-xl text-xs tracking-wider uppercase flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-50 transition-all shadow-[0_4px_25px_rgba(0,240,255,0.2)] cursor-pointer"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Provisioning Node Profile...
                </>
              ) : (
                <>
                  Publish Platform Profile <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-sys-text-muted pt-2">
            Already registered?{" "}
            <button 
              onClick={() => onNavigate("login")}
              className="text-sys-accent hover:underline font-semibold"
            >
              Log In
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-[10px] text-sys-text-muted border-t border-sys-border">
        TOTOO Sandbox Profile Creator v1.0.0
      </footer>
    </div>
  );
}
