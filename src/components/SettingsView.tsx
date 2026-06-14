/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Sliders, Mic, Brain, Save, Trash2, Award, 
  Sparkles, Check, Info, FileText, Sun, Moon 
} from "lucide-react";
import { AISettings, MemoryFact, UserProfile, Chat } from "../types";
import { UsageDashboard } from "./UsageDashboard";

interface SettingsViewProps {
  settings: AISettings;
  onUpdateSettings: (updatedClaims: AISettings) => void;
  memoryFacts: MemoryFact[];
  onDeleteFact: (factId: string) => void;
  onClearAllFacts: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  currentUser: UserProfile;
  chats: Chat[];
}

export default function SettingsView({ 
  settings, 
  onUpdateSettings, 
  memoryFacts, 
  onDeleteFact, 
  onClearAllFacts,
  theme,
  onToggleTheme,
  currentUser,
  chats
}: SettingsViewProps) {
  const [temperature, setTemperature] = useState(settings.temperature);
  const [systemInstruction, setSystemInstruction] = useState(settings.systemInstruction);
  const [userNickname, setUserNickname] = useState(settings.userNickname);
  const [prebuiltVoice, setPrebuiltVoice] = useState(settings.voiceSettings.prebuiltVoiceName);
  const [memoryEnabled, setMemoryEnabled] = useState(settings.memoryEnabled);
  const [success, setSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      temperature,
      systemInstruction,
      userNickname,
      voiceSettings: {
        ...settings.voiceSettings,
        prebuiltVoiceName: prebuiltVoice
      },
      memoryEnabled
    });

    setSuccess(true);
    setTimeout(() => setSuccess(false), 2500);
  };

  const previewVoice = () => {
    window.speechSynthesis.cancel();
    const mockSpeechText = `Connected. TOTOO voice system preset ${prebuiltVoice} is active. Ready to synthesize neural streams.`;
    const utterance = new SpeechSynthesisUtterance(mockSpeechText);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div id="settings-view-core" className="p-6 md:p-8 space-y-8 max-w-4xl mx-auto h-full overflow-y-auto">
      
      <div className="border-b border-sys-border pb-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-sys-text-high">System Configurations</h2>
        <p className="text-xs text-sys-text-muted mt-0.5">Tinker with AI temperature, default base rules, and voice playback modules</p>
      </div>

      {/* Usage Analytics Dashboard */}
      <UsageDashboard currentUser={currentUser} chats={chats} />

      {success && (
        <div className="p-3.5 bg-sys-accent/15 border border-sys-accent/30 text-sys-accent rounded-xl text-xs flex items-center gap-2">
          <Sparkles className="w-4 h-4 animate-spin" />
          <span>System instruction claims updated. Cached successfully!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid md:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Parameters Sliders */}
        <div className="md:col-span-6 space-y-6">
          
          {/* Temperature slider block */}
          <div className="bg-sys-surface border border-sys-border rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-sys-text-high flex items-center gap-2">
              <Sliders className="w-4 h-4 text-sys-accent" /> Temperature Sliders
            </h3>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-sys-text-muted">
                <span>Deterministic (Logical)</span>
                <span className="font-mono text-sys-accent font-bold bg-sys-bg px-2.5 py-0.5 rounded border border-sys-border">{temperature.toFixed(1)}</span>
                <span>Creative (Atmospheric)</span>
              </div>
              <input 
                id="temp-slider-input"
                type="range" 
                min="0.1" 
                max="1.8" 
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-sys-accent bg-sys-bg border border-sys-border rounded-lg appearance-none h-2"
              />
              <p className="text-[10px] text-sys-text-muted leading-relaxed">
                Lower metrics provide absolute context mapping (ideal for code), higher values increase structural variance.
              </p>
            </div>
          </div>

          {/* Voice settings block */}
          <div className="bg-sys-surface border border-sys-border rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-sys-text-high flex items-center gap-2">
              <Mic className="w-4 h-4 text-sys-purple" /> Vocal Presets Synthesis
            </h3>

            <div className="space-y-3">
              <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono block">Choose Vocals Profile</label>
              <div className="grid grid-cols-2 gap-2">
                {(["Kore", "Zephyr", "Puck", "Charon"] as const).map((voice) => (
                  <button
                    key={voice}
                    type="button"
                    onClick={() => setPrebuiltVoice(voice)}
                    className={`px-3 py-2 text-xs rounded-xl font-medium border text-center transition-all cursor-pointer ${prebuiltVoice === voice ? "bg-sys-bg border-sys-purple text-sys-purple" : "bg-sys-bg border-sys-border hover:border-sys-card text-sys-text-muted"}`}
                  >
                    {voice === "Kore" ? "Kore (Symmetric)" : voice === "Zephyr" ? "Zephyr (Calm)" : voice === "Puck" ? "Puck (Energetic)" : "Charon (Soft)"}
                  </button>
                ))}
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={previewVoice}
                  className="px-3.5 py-1.5 bg-sys-bg border border-sys-border hover:border-sys-purple/50 text-[10px] font-bold uppercase text-sys-text-high rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" /> Sample Voice
                </button>
              </div>
            </div>
          </div>

          {/* Theme Settings block */}
          <div className="bg-sys-surface border border-sys-border rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-sys-text-high flex items-center gap-2">
              {theme === "light" ? <Sun className="w-4 h-4 text-sys-accent" /> : <Moon className="w-4 h-4 text-sys-purple" />} Workspace Theme
            </h3>

            <div className="space-y-3">
              <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono block">Choose Aesthetic Theme</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { if (theme === "dark") onToggleTheme(); }}
                  className={`px-3 py-2 text-xs rounded-xl font-medium border text-center transition-all cursor-pointer ${theme === "light" ? "bg-sys-bg border-sys-accent/40 text-sys-accent font-semibold" : "bg-sys-bg border-sys-border hover:border-sys-card text-sys-text-muted"}`}
                >
                  Light Theme
                </button>
                <button
                  type="button"
                  onClick={() => { if (theme === "light") onToggleTheme(); }}
                  className={`px-3 py-2 text-xs rounded-xl font-medium border text-center transition-all cursor-pointer ${theme === "dark" ? "bg-sys-bg border-sys-purple/40 text-sys-purple font-semibold" : "bg-sys-bg border-sys-border hover:border-sys-card text-sys-text-muted"}`}
                >
                  Dark Obsidian
                </button>
              </div>
              <p className="text-[10px] text-sys-text-muted leading-relaxed">
                Toggle between the dark space Obsidian default interface and a clean, pure white high-contrast Light mode layout.
              </p>
            </div>
          </div>

          <div className="flex justify-start">
            <button 
              id="settings-save-btn"
              type="submit"
              className="px-6 py-3.5 bg-gradient-to-r from-sys-accent to-sys-purple text-sys-bg font-bold rounded-xl text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer hover:brightness-110"
            >
              <Save className="w-4 h-4" /> Save Core Controls
            </button>
          </div>

        </div>

        {/* Right Side: System Prompt & Facts Memory Lists */}
        <div className="md:col-span-6 space-y-6">
          
          {/* Instructions Box */}
          <div className="bg-sys-surface border border-sys-border rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-sys-text-high flex items-center gap-2">
              <FileText className="w-4 h-4 text-sys-accent" /> Custom System Guidelines
            </h3>
            
            <div className="space-y-2">
              <label className="text-[10px] tracking-wider uppercase text-sys-text-muted font-mono block">Instructions Injection</label>
              <textarea 
                id="sys-instruction-input"
                value={systemInstruction}
                onChange={(e) => setSystemInstruction(e.target.value)}
                placeholder="Ex. Respond solely in precise JSON blocks, or focus strictly on Rust code optimizations."
                rows={4}
                className="w-full p-3 bg-sys-bg border border-sys-border focus:border-sys-accent focus:ring-1 focus:ring-sys-accent rounded-xl text-xs text-sys-text-high font-sans resize-none"
              />
            </div>
          </div>

          {/* AI Memory Fact indexes */}
          <div className="bg-sys-surface border border-sys-border rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-sys-border pb-3">
              <h3 className="text-sm font-semibold text-sys-text-high flex items-center gap-2">
                <Brain className="w-4 h-4 text-sys-purple" /> Saved Memory Vectors
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono bg-sys-bg text-sys-text-muted border border-sys-border px-2 py-0.5 rounded font-bold">
                  {memoryFacts.length} FACTS
                </span>
                <input 
                  id="toggle-memory-input"
                  type="checkbox" 
                  checked={memoryEnabled}
                  onChange={(e) => setMemoryEnabled(e.target.checked)}
                  className="w-4 h-4 accent-sys-accent cursor-pointer"
                  title="Toggle cognitive memory facts save function"
                />
              </div>
            </div>

            <p className="text-[10px] text-sys-text-muted leading-relaxed">
              TOTOO AI extracts facts about your workflows (e.g., your design style preference) and retains them. Manage them directly below.
            </p>

            <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
              {memoryFacts.length === 0 ? (
                <div className="text-center py-4 bg-sys-bg/60 border border-sys-border rounded-xl">
                  <span className="text-[10px] text-sys-text-muted italic">Memory cache empty. Save a fact from the chat action bar.</span>
                </div>
              ) : (
                memoryFacts.map((fact) => (
                  <div key={fact.id} className="p-2.5 rounded-lg border border-sys-border bg-sys-bg flex items-center justify-between gap-3 text-left group">
                    <span className="text-xs text-sys-text-high leading-normal">{fact.text}</span>
                    <button 
                      id={`delete-fact-btn-${fact.id}`}
                      type="button"
                      onClick={() => onDeleteFact(fact.id)}
                      className="text-sys-text-muted hover:text-red-400 p-1 rounded-lg transition-colors cursor-pointer"
                      title="Erase fact"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {memoryFacts.length > 0 && (
              <button
                type="button"
                onClick={onClearAllFacts}
                className="text-[10px] font-bold text-red-400 hover:text-red-500 hover:underline uppercase block text-right cursor-pointer"
              >
                Clear All Memories
              </button>
            )}
          </div>

        </div>

      </form>
    </div>
  );
}
