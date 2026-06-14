/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { Sparkles, ArrowRight, MessageSquare, Mic, Shield, Cpu, RefreshCw, Zap } from "lucide-react";

interface LandingViewProps {
  onNavigate: (view: string) => void;
  onQuickStart: () => void;
}

export default function LandingView({ onNavigate, onQuickStart }: LandingViewProps) {
  // Mock conversation stream for the landing page terminal simulator
  const terminalLines = [
    { sender: "user", text: "TOTOO, design a premium interface moodboard." },
    { sender: "assistant", text: "Analyzing theme parameters..." },
    { sender: "assistant", text: "I recommend 'Ethereal Obsidian': a deep space background (#090A0F) accented with Electric Teal and carbon panels. It creates focus and preserves cognitive energy." },
    { sender: "user", text: "Synthesize vocal profile and synchronize storage memory." },
    { sender: "assistant", text: "Done. Connected to Zephyr prebuilt voice. Neural Fact saved: 'User prefers dark mode design system layout'." }
  ];

  return (
    <div id="landing-page-root" className="min-h-screen bg-sys-bg text-sys-text-high font-sans relative overflow-hidden flex flex-col justify-between">
      {/* Decorative Blur Background Vector Vectors */}
      <div className="ambient-glow-purple top-12 left-10" />
      <div className="ambient-glow-teal bottom-24 right-12" />

      {/* Floating Header */}
      <header className="border-b border-sys-border bg-sys-bg/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onNavigate("landing")}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sys-accent to-sys-purple flex items-center justify-center shadow-[0_0_15px_rgba(0,240,255,0.4)]">
              <Sparkles className="w-4.5 h-4.5 text-sys-bg" />
            </div>
            <span className="font-display font-bold text-lg tracking-wide bg-gradient-to-r from-sys-text-high via-sys-text-high to-sys-accent bg-clip-text text-transparent">
              TOTOO AI
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-sys-text-muted">
            <a href="#features" className="hover:text-sys-accent transition-colors">Features</a>
            <a href="#pricing" className="hover:text-sys-accent transition-colors">Pricing</a>
            <a href="#demo" className="hover:text-sys-accent transition-colors">Interactive Demo</a>
          </nav>

          <div className="flex items-center gap-3">
            <button 
              id="landing-login-btn"
              onClick={() => onNavigate("login")}
              className="px-4 py-2 text-sm font-medium text-sys-text-muted hover:text-sys-text-high transition-colors"
            >
              Sign In
            </button>
            <button 
              id="landing-register-btn"
              onClick={() => onNavigate("register")}
              className="px-4 py-2 text-sm font-medium bg-sys-border hover:bg-sys-card border border-sys-border hover:border-sys-accent/30 rounded-lg transition-all"
            >
              Sign Up
            </button>
            <button 
              id="landing-cta-shortcut"
              onClick={onQuickStart}
              className="hidden sm:flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-gradient-to-r from-sys-accent to-sys-purple hover:brightness-110 text-sys-bg rounded-lg shadow-lg hover:shadow-[0_0_20px_rgba(0,240,255,0.45)] transition-all"
            >
              Instant Chat <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-7xl mx-auto px-6 py-12 md:py-24 grid md:grid-cols-12 gap-12 items-center z-13">
        
        {/* Left Column: Hero Copy */}
        <div className="md:col-span-6 space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sys-accent/10 border border-sys-accent/30 text-sys-accent text-xs font-semibold tracking-wider uppercase">
            <Zap className="w-3.5 h-3.5" /> Next-Gen AI Workspace
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-sys-text-high">
            The mind that understands you.
          </h1>

          <p className="text-base sm:text-lg text-sys-text-muted leading-relaxed max-w-xl">
            TOTOO combines high-performance streaming neural patterns, persistent cognitive memory, custom multimodal file parsing, and prebuilt vocal synthetic outputs in one beautiful obsidian interface.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              id="landing-cta-primary"
              onClick={onQuickStart}
              className="flex items-center justify-center gap-2 px-7 py-4 text-base font-semibold bg-gradient-to-r from-sys-accent to-sys-purple text-sys-bg rounded-xl shadow-[0_4px_30px_rgba(0,240,255,0.2)] hover:shadow-[0_4px_40px_rgba(0,240,255,0.5)] transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              Launch TOTOO Free <ArrowRight className="w-5 h-5 animate-pulse" />
            </button>
            <button 
              id="landing-cta-secondary"
              onClick={() => {
                const doc = document.getElementById("features");
                doc?.scrollIntoView({ behavior: "smooth" });
              }}
              className="flex items-center justify-center px-7 py-4 text-base font-medium bg-sys-surface hover:bg-sys-card border border-sys-border rounded-xl hover:border-sys-accent/30 transition-all cursor-pointer"
            >
              Explore Features
            </button>
          </div>

          {/* Social Proof Stats */}
          <div className="pt-6 grid grid-cols-3 gap-6 border-t border-sys-border max-w-md">
            <div>
              <div className="text-2xl font-bold font-display text-sys-accent">1.2s</div>
              <div className="text-xs text-sys-text-muted">Average Latency</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-display text-sys-purple">99.9%</div>
              <div className="text-xs text-sys-text-muted">SSE Stream Uptime</div>
            </div>
            <div>
              <div className="text-2xl font-bold font-display text-white">2.5M</div>
              <div className="text-xs text-sys-text-muted">Saved Memories</div>
            </div>
          </div>
        </div>

        {/* Right Column: Terminal Demo Preview */}
        <div id="demo" className="md:col-span-6 w-full max-w-xl justify-self-center lg:justify-self-end">
          <div className="bg-sys-surface border border-sys-border rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            {/* Window bar */}
            <div className="bg-sys-bg h-11 px-4 flex items-center justify-between border-b border-sys-border">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
                <span className="text-xs text-sys-text-muted ml-2 font-mono">totoo-terminal.sh</span>
              </div>
              <div className="px-2 py-0.5 rounded bg-sys-surface text-[10px] font-mono text-sys-accent flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-sys-accent animate-ping" />
                STREAMING ACTIVE
              </div>
            </div>

            {/* Terminal contents */}
            <div className="p-5 font-mono text-xs space-y-4 min-h-[300px] flex flex-col justify-end">
              {terminalLines.map((line, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.7, duration: 0.3 }}
                  className={`flex flex-col gap-1 ${line.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <span className={`text-[10px] uppercase tracking-wider ${line.sender === "user" ? "text-sys-purple" : "text-sys-accent"}`}>
                    {line.sender === "user" ? "• User Prompt" : "• TOTOO AI Core"}
                  </span>
                  <div className={`p-2.5 rounded-lg max-w-[85%] text-left ${line.sender === "user" ? "bg-sys-card text-sys-text-high" : "bg-sys-bg border border-sys-border text-sys-text-muted"}`}>
                    {line.text}
                  </div>
                </motion.div>
              ))}

              {/* Loader Simulator */}
              <div className="flex items-center gap-2 text-[10px] text-sys-text-muted pt-2 border-t border-sys-border/30">
                <RefreshCw className="w-3 h-3 animate-spin text-sys-accent" />
                <span>Running analytical context indexing... Synced successfully with localStorage memory facts cache.</span>
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* Grid of Awesome Features */}
      <section id="features" className="border-t border-sys-border bg-sys-surface/40 py-16 md:py-24 z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <h2 className="font-display text-3xl font-bold text-sys-text-high">Architected for Speed. Crafted for Depth.</h2>
            <p className="text-sm text-sys-text-muted">
              We ditched empty widgets and visual bloat. TOTOO AI focuses on clean, precise AI workflows that save time.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-xl bg-sys-surface border border-sys-border hover:border-sys-accent/30 transition-all space-y-4 group">
              <div className="w-10 h-10 rounded-lg bg-sys-accent/10 flex items-center justify-center text-sys-accent group-hover:scale-110 transition-transform">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-sys-text-high">Streaming Responses</h3>
              <p className="text-xs text-sys-text-muted leading-relaxed">
                Enjoy real-time streaming utilizing standard high-speed server-pushed events connected to Google's fast models.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-sys-surface border border-sys-border hover:border-sys-purple/30 transition-all space-y-4 group">
              <div className="w-10 h-10 rounded-lg bg-sys-purple/10 flex items-center justify-center text-sys-purple group-hover:scale-110 transition-transform">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-sys-text-high">Neural Memory</h3>
              <p className="text-xs text-sys-text-muted leading-relaxed">
                Configure your saved credentials and facts. TOTOO retains your layout settings, name, and background instructions safely.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-sys-surface border border-sys-border hover:border-sys-accent/30 transition-all space-y-4 group">
              <div className="w-10 h-10 rounded-lg bg-sys-accent/10 flex items-center justify-center text-sys-accent group-hover:scale-110 transition-transform">
                <Mic className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-sys-text-high">Voice Playback</h3>
              <p className="text-xs text-sys-text-muted leading-relaxed">
                Speak directly and play synthetic responses natively using modern browser audio contexts combined with TTS processors.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-sys-surface border border-sys-border hover:border-sys-purple/30 transition-all space-y-4 group">
              <div className="w-10 h-10 rounded-lg bg-sys-purple/10 flex items-center justify-center text-sys-purple group-hover:scale-110 transition-transform">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-sys-text-high">Secure Processing Sandbox</h3>
              <p className="text-xs text-sys-text-muted leading-relaxed">
                All model tokens are fetched through strict backend APIs keeping keys hidden. Fully compliant offline local cache.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-sys-border bg-sys-bg py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-sys-text-muted">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sys-text-high tracking-wider">TOTOO AI</span>
            <span>© 2026 Sandbox Workspace. All rights reserved.</span>
          </div>
          <div className="flex gap-6">
            <a href="#help" className="hover:text-sys-text-high transition-colors" onClick={(e) => { e.preventDefault(); onNavigate("help"); }}>Help Center</a>
            <a href="#privacy" className="hover:text-sys-text-high transition-colors">Privacy Policy</a>
            <a href="#terms" className="hover:text-sys-text-high transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
