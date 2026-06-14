/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Award, Check, Sparkles, ShieldCheck, Zap, RefreshCw } from "lucide-react";

interface SubscriptionViewProps {
  currentTier: string;
  onUpgrade: (tier: "Free" | "Pro" | "Enterprise") => void;
}

export default function SubscriptionView({ currentTier, onUpgrade }: SubscriptionViewProps) {
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  const handleUpgradeTrigger = (tier: "Free" | "Pro" | "Enterprise") => {
    setLoadingTier(tier);
    setTimeout(() => {
      onUpgrade(tier);
      setLoadingTier(null);
    }, 1200);
  };

  const pricingModels = [
    {
      name: "Free Stream",
      price: "$0",
      description: "Ephemeral visual workspace for simple Q&A",
      features: [
        "Base generation speeds",
        "Gemini 3.5 Flash Model Access",
        "Max 3 active chats",
        "Standard layout customization",
        "Ephemeral system settings"
      ],
      tierTag: "Free" as const,
      accentColor: "border-sys-border"
    },
    {
      name: "Pro Catalyst",
      price: "$20",
      description: "Persistent cognitive workspace optimized for tech-builders",
      features: [
        "Priority high-speed stream rates",
        "Multi-model visual file parsing",
        "Infinite chats folders save catalog",
        "Custom Voice text-to-speech synthesize",
        "Active Cognitive Memory facts index",
        "Full system instructions injection"
      ],
      tierTag: "Pro" as const,
      accentColor: "border-sys-accent shadow-[0_0_20px_rgba(0,240,255,0.15)] bg-sys-surface/60"
    },
    {
      name: "Enterprise Core",
      price: "$150",
      description: "Deep neural workspaces for scale and orchestration",
      features: [
        "Unrestricted priority bandwidth",
        "Dedicated cloud database instance setup",
        "Custom branded fine-tunings",
        "SAML SSO organizational authorization",
        "24/7 priority support line"
      ],
      tierTag: "Enterprise" as const,
      accentColor: "border-sys-purple shadow-[0_0_20px_rgba(157,78,221,0.15)]"
    }
  ];

  return (
    <div id="subscription-pricing" className="p-6 md:p-8 space-y-8 max-w-5xl mx-auto h-full overflow-y-auto">
      
      <div className="border-b border-sys-border pb-6 text-center max-w-2xl mx-auto space-y-2">
        <h2 className="font-display text-3xl font-extrabold tracking-tight text-sys-text-high">Service Tiers Core Matrix</h2>
        <p className="text-xs text-sys-text-muted">Unleash priority streaming, multimodal visuals, and structural neural memory profiles</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 items-stretch">
        {pricingModels.map((pricing) => {
          const isActive = currentTier === pricing.tierTag;
          const isPayingTier = pricing.tierTag !== "Free";

          return (
            <div 
              key={pricing.name}
              className={`p-6 rounded-2xl border flex flex-col justify-between space-y-6 relative transition-all transform hover:-translate-y-1 ${pricing.accentColor}`}
            >
              {pricing.tierTag === "Pro" && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-sys-accent to-sys-purple text-sys-bg font-extrabold text-[8px] tracking-widest uppercase rounded-full shadow-lg">
                  RECOMMENDED PLATFORM
                </span>
              )}

              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-sys-border/40 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-sys-text-high font-display">{pricing.name}</h3>
                    <p className="text-[10px] text-sys-text-muted mt-1 leading-normal">{pricing.description}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-extrabold font-display text-sys-text-high">{pricing.price}</span>
                    <span className="text-[9px] text-sys-text-muted block">/ month</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-[9px] uppercase font-mono text-sys-text-high font-semibold tracking-wider">Scope Included</span>
                  <ul className="space-y-2">
                    {pricing.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-sys-text-muted text-left">
                        <Check className="w-4 h-4 text-sys-accent shrink-0 mt-0.5" />
                        <span className="leading-tight">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-sys-border/40">
                {isActive ? (
                  <div className="w-full py-3 bg-sys-surface text-sys-accent border border-sys-accent/40 rounded-xl text-xs font-bold uppercase tracking-wider text-center flex items-center justify-center gap-2">
                    <ShieldCheck className="w-4 h-4" /> ACTIVE SUBSCRIPTION
                  </div>
                ) : (
                  <button
                    id={`upgrade-trigger-${pricing.tierTag}`}
                    onClick={() => handleUpgradeTrigger(pricing.tierTag)}
                    disabled={loadingTier !== null}
                    className={`w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      pricing.tierTag === "Pro" 
                        ? "bg-gradient-to-r from-sys-accent to-sys-purple text-sys-bg hover:brightness-110 shadow-md"
                        : "bg-sys-bg border border-sys-border hover:border-sys-accent/30 text-sys-text-high"
                    }`}
                  >
                    {loadingTier === pricing.tierTag ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" /> Provisioning Node...
                      </>
                    ) : (
                      <>
                        Activate {pricing.name.split(" ")[0]} Node <Zap className="w-4.5 h-4.5" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 bg-sys-surface/40 border border-sys-border rounded-xl text-center max-w-xl mx-auto space-y-1">
        <span className="text-xs text-sys-text-muted flex items-center justify-center gap-1.5 font-bold">
          <Sparkles className="w-4 h-4 text-sys-accent" /> Sandbox Secure Checkout Block Complete
        </span>
        <p className="text-[10px] text-sys-text-muted leading-relaxed">
          Toggled upgrade buttons simulate complete transactional feedback loops instantly. No real credit cards or money bills requested.
        </p>
      </div>

    </div>
  );
}
