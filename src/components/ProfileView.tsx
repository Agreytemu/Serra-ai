/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, Mail, Award, Key, Save, Sparkles, Database } from "lucide-react";
import { UserProfile } from "../types";

interface ProfileViewProps {
  currentUser: UserProfile;
  onUpdateUser: (updatedClaims: Partial<UserProfile>) => void;
}

export default function ProfileView({ currentUser, onUpdateUser }: ProfileViewProps) {
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [success, setSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({ name: name.toUpperCase(), email });
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2500);
  };

  return (
    <div id="profile-view-dashboard" className="p-6 md:p-8 space-y-8 max-w-4xl mx-auto h-full overflow-y-auto">
      
      <div className="border-b border-sys-border pb-6 flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-sys-text-high">Platform Node Profile</h2>
          <p className="text-xs text-sys-text-muted mt-0.5">Control visual badges and platform credentials</p>
        </div>
        <span className="px-3.5 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase bg-sys-accent/10 border border-sys-accent/30 text-sys-accent flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,240,255,0.15)]">
          <Award className="w-4 h-4" /> {currentUser.tier} TIER
        </span>
      </div>

      {success && (
        <div className="p-3.5 bg-sys-accent/15 border border-sys-accent/30 text-sys-accent rounded-xl text-xs flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span>Profile configuration updated successfully! Saved to localStorage node cache.</span>
        </div>
      )}

      <div className="grid md:grid-cols-12 gap-8 items-start">
        
        {/* Left column: Info card */}
        <div className="md:col-span-5 bg-sys-surface border border-sys-border rounded-2xl p-6 text-center space-y-6">
          <div className="relative inline-block">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-sys-accent to-sys-purple flex items-center justify-center text-4xl font-extrabold font-display text-sys-bg mx-auto shadow-xl">
              {currentUser.name.slice(0, 2)}
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-sys-accent text-sys-bg text-xs font-bold flex items-center justify-center border-2 border-sys-surface">
              ✓
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-sys-text-high font-display">{currentUser.name}</h3>
            <span className="text-xs text-sys-text-muted">{currentUser.email}</span>
          </div>

          <div className="border-t border-sys-border pt-6 grid grid-cols-2 gap-4">
            <div className="p-3 bg-sys-bg rounded-xl border border-sys-border text-center">
              <span className="text-xs text-sys-text-muted block mb-0.5">Joined Port</span>
              <span className="text-xs font-bold text-sys-text-high font-mono">{currentUser.joinedAt}</span>
            </div>
            <div className="p-3 bg-sys-bg rounded-xl border border-sys-border text-center">
              <span className="text-xs text-sys-text-muted block mb-0.5">Node Status</span>
              <span className="text-[10px] tracking-wider font-bold text-sys-accent font-mono uppercase">ONLINE</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-sys-border/65 bg-[#0c0d12] flex items-center gap-3">
            <Database className="w-8 h-8 text-sys-purple shrink-0" />
            <div className="text-left overflow-hidden">
              <div className="text-[10px] uppercase font-mono tracking-wider text-sys-text-high">Storage Sync</div>
              <div className="text-xs font-bold font-mono text-sys-text-muted truncate">350,000 Sandbox Words</div>
            </div>
          </div>
        </div>

        {/* Right column: Edit forms */}
        <div className="md:col-span-7 bg-sys-surface border border-sys-border rounded-2xl p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-sys-text-muted font-mono border-b border-sys-border pb-2 mb-4">Edit Credentials</h3>

            <div className="space-y-1.5">
              <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono">User Handle Nickname</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sys-text-muted">
                  <User className="w-4 h-4" />
                </span>
                <input 
                  id="profile-name-input"
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-sys-bg border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-xs transition-all text-sys-text-high font-sans"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono">Mail Address Sync</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sys-text-muted">
                  <Mail className="w-4 h-4" />
                </span>
                <input 
                  id="profile-email-input"
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-sys-bg border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-xs transition-all text-sys-text-high font-sans"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-sys-border mt-6">
              <button 
                id="profile-save-btn"
                type="submit"
                className="px-6 py-3 bg-sys-accent hover:brightness-110 text-sys-bg font-semibold rounded-xl text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
              >
                <Save className="w-4 h-4" /> Commit Profile Claims
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
