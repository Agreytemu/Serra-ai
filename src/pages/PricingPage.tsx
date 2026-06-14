/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { 
  Check, ShieldCheck, Zap, RefreshCw, XCircle, 
  HelpCircle, Sparkles, Receipt, Download, AlertTriangle
} from "lucide-react";
import { useSubscription } from "../hooks/useSubscription";
import { UserProfile } from "../types";

interface PricingPageProps {
  currentUser: UserProfile;
  onUpdateUser: (updated: Partial<UserProfile>) => void;
  onBackToApp?: () => void;
}

export default function PricingPage({ currentUser, onUpdateUser, onBackToApp }: PricingPageProps) {
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");
  const { 
    subscription, 
    billingLimits, 
    invoices, 
    loading, 
    error, 
    initiateCheckout, 
    cancelActivePlan, 
    downloadInvoiceMock,
    refreshSubscription
  } = useSubscription(currentUser.id);

  const plans = [
    {
      id: "Free" as const,
      name: "Free Sandbox",
      price: { monthly: 0, yearly: 0 },
      description: "Basic sensory access for casual builders and developers.",
      features: [
        "15 LLM Messages per day",
        "30,000 max context Tokens/day",
        "5MB maximum File uploads",
        "3 Visual OCR/Vision scans per day",
        "1 Minute (60k ms) of Voice TTS synthesis",
        "Standard stream responses",
        "Ephemeral context persistence"
      ],
      limits: {
        messages: "15/day",
        tokens: "30k/day",
        files: "5MB max",
        vision: "3/day",
        voice: "1 min/day"
      },
      cta: "Current Standard"
    },
    {
      id: "Pro" as const,
      name: "Pro Catalyst",
      price: { monthly: 20, yearly: 16 },
      description: "Empower cognitive tools with persistent memory buffers and high bandwidths.",
      features: [
        "200 LLM Messages per day",
        "1,000,000 context Tokens/day",
        "100MB premium File uploads",
        "50 Visual OCR/Vision scans per day",
        "10 Minutes (600k ms) Voice playback",
        "Priority high-speed responses",
        "Active Cognitive Memory database core",
        "Fully custom system instructions",
        "Includes 7-day trials for new users"
      ],
      limits: {
        messages: "200/day",
        tokens: "1M/day",
        files: "100MB max",
        vision: "50/day",
        voice: "10 min/day"
      },
      cta: "Activate Catalyst"
    },
    {
      id: "Enterprise" as const,
      name: "Enterprise Core",
      price: { monthly: 150, yearly: 120 },
      description: "Scale multi-tenant cognitive workloads with dedicated isolation.",
      features: [
        "Virtually unlimited daily messages",
        "Unbounded context token rates",
        "1GB Maximum file uploading limit",
        "Virtually unlimited visual queries",
        "Virtually unlimited vocal speech nodes",
        "Ultra-low latency dedicated endpoints",
        "Isolated multi-tenant Cloud database",
        "SAML SSO organizational authorization",
        "Dedicated account technical analyst"
      ],
      limits: {
        messages: "Unlimited",
        tokens: "Unlimited",
        files: "1GB max",
        vision: "Unlimited",
        voice: "Unlimited"
      },
      cta: "Provision Enterprise"
    }
  ];

  const handleCheckoutTrigger = async (planId: "Pro" | "Enterprise") => {
    await initiateCheckout(planId, billingPeriod);
    // Locally simulate success callback for offline testing environments
    onUpdateUser({ tier: planId });
  };

  const handleCancelClick = async () => {
    if (confirm("Are you sure you want to cancel your professional subscription tier? Account resources will revert to Free Sandbox limits instantly.")) {
      await cancelActivePlan();
      onUpdateUser({ tier: "Free" });
    }
  };

  const activePlanId = subscription?.planId || currentUser.tier || "Free";

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-6xl mx-auto h-full overflow-y-auto font-sans">
      
      {/* Visual Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sys-border pb-6">
        <div className="text-left space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-sys-accent/10 border border-sys-accent/35 rounded-lg text-sys-accent flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </span>
            <h1 className="font-display text-2xl font-black tracking-widest bg-gradient-to-r from-sys-text-high to-sys-accent bg-clip-text text-transparent uppercase">
              Monetization Portal & SaaS Tiers
            </h1>
          </div>
          <p className="text-xs text-sys-text-muted">
            Configure secure billing structures, view persistent usage quota enforcements, and fetch downloadable invoice receipts.
          </p>
        </div>

        {onBackToApp && (
          <button 
            onClick={onBackToApp}
            className="px-4 py-2 border border-sys-border bg-sys-surface text-sys-text-high hover:bg-sys-bg hover:border-sys-accent/45 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
          >
            ← BACK TO CHAT
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 bg-red-950/20 border border-red-500/30 rounded-xl text-red-400 text-xs flex items-center gap-2 max-w-2xl mx-auto">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Monthly / Yearly Billing Cycle Trigger Toggle */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => setBillingPeriod("monthly")}
          className={`py-2 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            billingPeriod === "monthly"
              ? "bg-sys-surface border-sys-accent text-sys-accent"
              : "border-sys-border text-sys-text-muted hover:text-sys-text-high"
          }`}
        >
          Monthly Billing
        </button>

        <button
          onClick={() => setBillingPeriod("yearly")}
          className={`py-2 px-4 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer relative ${
            billingPeriod === "yearly"
              ? "bg-sys-surface border-sys-accent text-sys-accent"
              : "border-sys-border text-sys-text-muted hover:text-sys-text-high"
          }`}
        >
          Yearly Billing
          <span className="bg-emerald-500 text-sys-bg text-[8ppx] font-black uppercase px-1.5 py-0.5 rounded-full scale-90 tracking-wide">
            Save 20%
          </span>
        </button>
      </div>

      {/* Subscription Pricing Grid Cards */}
      <div className="grid md:grid-cols-3 gap-6 items-stretch">
        {plans.map((p) => {
          const isActive = activePlanId === p.id;
          const displayPrice = billingPeriod === "yearly" ? p.price.yearly : p.price.monthly;

          return (
            <div 
              key={p.id}
              className={`p-6 rounded-2xl border flex flex-col justify-between space-y-6 relative transition-all ${
                isActive 
                  ? p.id === "Pro"
                    ? "border-sys-accent bg-sys-accent/5 shadow-[0_0_25px_rgba(0,240,255,0.12)] scale-[1.02]"
                    : p.id === "Enterprise"
                      ? "border-sys-purple bg-sys-purple/5 shadow-[0_0_25px_rgba(168,85,247,0.12)] scale-[1.02]"
                      : "border-sys-text-high bg-sys-surface/40 scale-[1.02]"
                  : "border-sys-border bg-sys-surface/20 hover:border-sys-border/80 hover:-translate-y-0.5"
              }`}
            >
              {isActive && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-sys-accent to-sys-purple text-sys-bg font-black text-[8px] tracking-widest uppercase rounded-full shadow-lg">
                  CURRENT PASS TIER
                </span>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-sys-text-high font-display">{p.name}</h3>
                  <p className="text-[10px] text-sys-text-muted leading-relaxed min-h-[32px] text-left">{p.description}</p>
                </div>

                <div className="py-2.5 border-y border-sys-border/30 flex items-baseline gap-1">
                  <span className="text-3xl font-black font-display text-sys-text-high">
                    ${displayPrice}
                  </span>
                  <span className="text-[10px] text-sys-text-muted uppercase font-mono">
                    / USD per month {billingPeriod === "yearly" && "(billed annually)"}
                  </span>
                </div>

                <div className="space-y-3">
                  <span className="text-[9px] uppercase font-mono text-sys-text-muted font-bold tracking-widest block text-left">
                    Tier Boundaries
                  </span>
                  
                  <div className="grid grid-cols-2 gap-2 text-[10px] bg-sys-bg/50 p-3 rounded-lg border border-sys-border/40 text-left">
                    <div>
                      <div className="text-sys-text-muted">Messages</div>
                      <div className="font-bold text-sys-text-high font-mono">{p.limits.messages}</div>
                    </div>
                    <div>
                      <div className="text-sys-text-muted">Context Tokens</div>
                      <div className="font-bold text-sys-text-high font-mono">{p.limits.tokens}</div>
                    </div>
                    <div>
                      <div className="text-sys-text-muted">Max Upload</div>
                      <div className="font-bold text-sys-text-high font-mono">{p.limits.files}</div>
                    </div>
                    <div>
                      <div className="text-sys-text-muted">Voice Playback</div>
                      <div className="font-bold text-sys-text-high font-mono">{p.limits.voice}</div>
                    </div>
                  </div>

                  <ul className="space-y-2.5 pt-1.5 text-left">
                    {p.features.map((ft, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-sys-text-muted">
                        <Check className="w-4 h-4 text-sys-accent shrink-0 mt-0.5" />
                        <span className="leading-snug">{ft}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Operations Link */}
              <div className="pt-4 border-t border-sys-border/30">
                {isActive ? (
                  p.id === "Free" ? (
                    <div className="w-full py-3 bg-sys-surface/40 border border-sys-border text-sys-text-muted rounded-xl text-xs font-semibold text-center uppercase tracking-wider">
                      Sandbox Active
                    </div>
                  ) : (
                    <button
                      onClick={handleCancelClick}
                      disabled={loading}
                      className="w-full py-3 bg-sys-surface border border-red-500/40 hover:bg-red-950/10 hover:border-red-500 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                      CANCEL ENTITLEMENT
                    </button>
                  )
                ) : (
                  <button
                    disabled={loading}
                    onClick={() => {
                      if (p.id === "Free") {
                        onUpdateUser({ tier: "Free" });
                      } else {
                        handleCheckoutTrigger(p.id);
                      }
                    }}
                    className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all text-sys-bg cursor-pointer ${
                      p.id === "Pro"
                        ? "bg-gradient-to-r from-sys-accent to-sys-purple hover:brightness-110"
                        : p.id === "Enterprise"
                          ? "bg-sys-purple hover:brightness-110"
                          : "bg-sys-surface border border-sys-border text-sys-text-high hover:border-sys-accent"
                    }`}
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" /> Synchronizing...
                      </>
                    ) : (
                      <>
                        {p.cta} <Zap className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Daily Quota Verification & Tracking Console */}
      <div className="grid md:grid-cols-2 gap-6 items-stretch">
        
        {/* Real-Time Live Quotas Monitor */}
        <div className="bg-sys-surface border border-sys-border rounded-xl p-5 space-y-4 text-left flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-sys-text-high flex items-center gap-2">
              <Zap className="w-4 h-4 text-sys-accent" /> Active Daily Quota Enforcements
            </h4>
            <p className="text-[10px] text-sys-text-muted">
              Quotas represent raw telemetry consumed from daily system limits in your current model stream lifecycle.
            </p>
          </div>

          <div className="space-y-3.5 pt-2">
            <div>
              <div className="flex justify-between text-[10px] font-mono mb-1">
                <span className="text-sys-text-muted">Chat Messages</span>
                <span className="text-sys-text-high font-bold">
                  {billingLimits?.currentUsage?.messages || 0} / {activePlanId === "Free" ? "15" : activePlanId === "Pro" ? "200" : "Unlimited"}
                </span>
              </div>
              <div className="h-1.5 w-full bg-sys-bg rounded-all overflow-hidden border border-sys-border/40">
                <div 
                  className="bg-sys-accent h-full rounded"
                  style={{ 
                    width: `${Math.min(100, ((billingLimits?.currentUsage?.messages || 0) / (activePlanId === "Free" ? 15 : activePlanId === "Pro" ? 200 : 99999)) * 100)}%` 
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-mono mb-1">
                <span className="text-sys-text-muted">Vision Inquiries</span>
                <span className="text-sys-text-high font-bold">
                  {billingLimits?.currentUsage?.vision || 0} / {activePlanId === "Free" ? "3" : activePlanId === "Pro" ? "50" : "Unlimited"}
                </span>
              </div>
              <div className="h-1.5 w-full bg-sys-bg rounded-all overflow-hidden border border-sys-border/40">
                <div 
                  className="bg-sys-purple h-full rounded"
                  style={{ 
                    width: `${Math.min(100, ((billingLimits?.currentUsage?.vision || 0) / (activePlanId === "Free" ? 3 : activePlanId === "Pro" ? 50 : 99999)) * 100)}%` 
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[10px] font-mono mb-1">
                <span className="text-sys-text-muted">Voice TTS Stream</span>
                <span className="text-sys-text-high font-bold">
                  {Math.round((billingLimits?.currentUsage?.voiceMs || 0) / 1000)}s / {activePlanId === "Free" ? "60s" : activePlanId === "Pro" ? "600s" : "Unlimited"}
                </span>
              </div>
              <div className="h-1.5 w-full bg-sys-bg rounded-all overflow-hidden border border-sys-border/40">
                <div 
                  className="bg-emerald-400 h-full rounded"
                  style={{ 
                    width: `${Math.min(100, ((billingLimits?.currentUsage?.voiceMs || 0) / (activePlanId === "Free" ? 60000 : activePlanId === "Pro" ? 600000 : 99999999)) * 100)}%` 
                  }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 pt-2 border-t border-sys-border/20 text-[10px] text-sys-text-muted">
            <RefreshCw className="w-3.5 h-3.5 animate-spin-slow text-sys-accent" />
            <span>Telemetry resets daily at 00:00 UTC.</span>
          </div>
        </div>

        {/* Invoice Receipt List */}
        <div className="bg-sys-surface border border-sys-border rounded-xl p-5 space-y-4 text-left flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-sys-text-high flex items-center gap-2">
              <Receipt className="w-4 h-4 text-sys-purple" /> Historic Invoices & Receipts
            </h4>
            <p className="text-[10px] text-sys-text-muted">
              Retrieve downloadable receipts generated by the Stripe payment gateway secure proxy layer.
            </p>
          </div>

          <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
            {invoices.length === 0 ? (
              <div className="py-8 text-center text-sys-text-muted italic border border-dashed border-sys-border/40 rounded-lg">
                No invoices found. Standard Free sandbox plans produce zero invoices.
              </div>
            ) : (
              invoices.map((inv) => (
                <div 
                  key={inv.id}
                  className="p-2.5 bg-sys-bg border border-sys-border hover:border-sys-accent/30 rounded-lg flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-mono text-[10px] text-sys-text-high font-bold">{inv.id}</div>
                    <div className="text-[9px] text-sys-text-muted">{inv.date} • {inv.planName}</div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sys-text-high font-mono">{inv.amount}</span>
                    <button
                      onClick={() => downloadInvoiceMock(inv.id)}
                      className="p-1.5 bg-sys-surface hover:bg-sys-bg text-sys-accent hover:text-white border border-sys-border rounded-lg cursor-pointer transition-colors"
                      title="Download Invoice File"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="text-[9.5px] text-sys-text-muted border-t border-sys-border/20 pt-2 leading-relaxed">
            Payment transactions are managed via verified test sandbox routes. All web sessions remain secure and encrypted.
          </div>
        </div>

      </div>

    </div>
  );
}
