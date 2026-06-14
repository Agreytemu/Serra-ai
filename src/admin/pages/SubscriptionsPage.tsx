/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { collection, getDocs, doc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { 
  Award, Calendar, ShieldAlert, ArrowUpRight, Ban, RefreshCw, Sparkles, AlertCircle, HeartCrack, DollarSign, Clock 
} from "lucide-react";
import { RevenueService } from "../services/revenueService";

interface SubscriptionRecord {
  id: string; // userId
  userId: string;
  email: string;
  planId: "Free" | "Pro" | "Enterprise";
  status: "active" | "canceled" | "trialing" | "past_due";
  billingPeriod: "monthly" | "yearly";
  currentPeriodStart: string;
  currentPeriodEnd: string;
  refunded?: boolean;
}

export const SubscriptionsPage: React.FC = () => {
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedSub, setSelectedSub] = useState<SubscriptionRecord | null>(null);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const colRef = collection(db, "subscriptions");
      const snap = await getDocs(colRef);
      const list: SubscriptionRecord[] = [];

      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as SubscriptionRecord);
      });

      if (list.length === 0) {
        setSubscriptions(getMockSubscriptions());
      } else {
        setSubscriptions(list);
      }
    } catch (e) {
      console.warn("Unable to read firestore subscriptions, feeding mock registry:", e);
      setSubscriptions(getMockSubscriptions());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleExtendDuration = async (sub: SubscriptionRecord, days: number) => {
    const currentEndEpoch = new Date(sub.currentPeriodEnd).getTime();
    const newEndEpoch = currentEndEpoch + (days * 24 * 60 * 60 * 1000);
    const newEndDateString = new Date(newEndEpoch).toISOString();

    try {
      const subRef = doc(db, "subscriptions", sub.id);
      await updateDoc(subRef, { currentPeriodEnd: newEndDateString });

      await RevenueService.logAdminAction(
        "admin-active",
        "mbalizistudents@gmail.com",
        "subscription_change",
        `Admin extended subscription validity of user ${sub.email || sub.userId} by ${days} days (New End: ${newEndDateString.split("T")[0]})`
      );

      // Mutate local state
      setSubscriptions(prev => prev.map(s => s.id === sub.id ? { ...s, currentPeriodEnd: newEndDateString } : s));
      if (selectedSub?.id === sub.id) {
        setSelectedSub(prev => prev ? { ...prev, currentPeriodEnd: newEndDateString } : null);
      }
    } catch {
      // Local fallback representation
      setSubscriptions(prev => prev.map(s => s.id === sub.id ? { ...s, currentPeriodEnd: newEndDateString } : s));
      if (selectedSub?.id === sub.id) {
        setSelectedSub(prev => prev ? { ...prev, currentPeriodEnd: newEndDateString } : null);
      }
    }
  };

  const handleStatusChange = async (sub: SubscriptionRecord, status: SubscriptionRecord["status"]) => {
    try {
      const subRef = doc(db, "subscriptions", sub.id);
      await updateDoc(subRef, { status });

      await RevenueService.logAdminAction(
        "admin-active",
        "mbalizistudents@gmail.com",
        "subscription_change",
        `Manual subscription status alteration of user ${sub.email || sub.userId} to ${status}`
      );

      setSubscriptions(prev => prev.map(s => s.id === sub.id ? { ...s, status } : s));
      if (selectedSub?.id === sub.id) {
        setSelectedSub(prev => prev ? { ...prev, status } : null);
      }
    } catch {
      setSubscriptions(prev => prev.map(s => s.id === sub.id ? { ...s, status } : s));
      if (selectedSub?.id === sub.id) {
        setSelectedSub(prev => prev ? { ...prev, status } : null);
      }
    }
  };

  const handleRefundToggle = async (sub: SubscriptionRecord) => {
    const refundState = !sub.refunded;
    try {
      const subRef = doc(db, "subscriptions", sub.id);
      await updateDoc(subRef, { refunded: refundState });

      await RevenueService.logAdminAction(
        "admin-active",
        "mbalizistudents@gmail.com",
        "payment",
        `Manual invoice marking: Set user ${sub.email || sub.userId} refund state to ${refundState}`
      );

      setSubscriptions(prev => prev.map(s => s.id === sub.id ? { ...s, refunded: refundState } : s));
      if (selectedSub?.id === sub.id) {
        setSelectedSub(prev => prev ? { ...prev, refunded: refundState } : null);
      }
    } catch {
      setSubscriptions(prev => prev.map(s => s.id === sub.id ? { ...s, refunded: refundState } : s));
      if (selectedSub?.id === sub.id) {
        setSelectedSub(prev => prev ? { ...prev, refunded: refundState } : null);
      }
    }
  };

  const getMockSubscriptions = (): SubscriptionRecord[] => {
    return [
      { id: "usr-4512", userId: "usr-4512", email: "fatma@othman.co.tz", planId: "Pro", status: "active", billingPeriod: "monthly", currentPeriodStart: "2026-06-01T00:00:00Z", currentPeriodEnd: "2026-07-01T00:00:00Z", refunded: false },
      { id: "usr-1102", userId: "usr-1102", email: "khalfan@salim-ventures.com", planId: "Enterprise", status: "active", billingPeriod: "yearly", currentPeriodStart: "2026-05-15T00:00:00Z", currentPeriodEnd: "2027-05-15T00:00:00Z", refunded: false },
      { id: "usr-9811", userId: "usr-9811", email: "idris@mkwawa.org", planId: "Free", status: "canceled", billingPeriod: "monthly", currentPeriodStart: "2026-06-11T00:00:00Z", currentPeriodEnd: "2026-07-11T00:00:00Z", refunded: false },
      { id: "usr-2904", userId: "usr-2904", email: "siza.charles@gmail.com", planId: "Pro", status: "active", billingPeriod: "monthly", currentPeriodStart: "2026-05-22T00:00:00Z", currentPeriodEnd: "2026-06-22T00:00:00Z", refunded: false },
      { id: "usr-8199", userId: "usr-8199", email: "mwasu.alpha@agency.co.tz", planId: "Enterprise", status: "past_due", billingPeriod: "monthly", currentPeriodStart: "2026-05-01T00:00:00Z", currentPeriodEnd: "2026-06-01T00:00:00Z", refunded: false }
    ];
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 min-h-[300px]">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
        <span className="font-mono text-xs text-slate-500">PARSING SUBSCRIPTIONS & LIFETIME BOUNDS...</span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Active Subscriptions List Table */}
      <div className="xl:col-span-2 space-y-4">
        <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl overflow-hidden">
          <div className="p-4 border-b border-slate-800/60 flex items-center justify-between bg-slate-900/10">
            <h3 className="text-sm font-bold text-white font-sans flex items-center gap-2">
              <Award className="w-4 h-4 text-purple-400" /> Subscription & SLA Overrides ({subscriptions.length})
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead>
                <tr className="border-b border-slate-800 font-mono text-slate-500 uppercase text-[10px] bg-slate-950/40">
                  <th className="p-4">RECIPIENT</th>
                  <th className="p-4">PLAN TIER</th>
                  <th className="p-4">MEMBERSHIP INTERVAL</th>
                  <th className="p-4">RENEWAL TIME</th>
                  <th className="p-4 text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {subscriptions.map((s) => (
                  <tr 
                    key={s.id}
                    className={`hover:bg-slate-900/10 cursor-pointer ${selectedSub?.id === s.id ? "bg-cyan-950/10" : ""}`}
                    onClick={() => setSelectedSub(s)}
                  >
                    <td className="p-4 font-semibold text-white">
                      <div>{s.email || "System Client"}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">{s.id}</div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono capitalize leading-none font-semibold ${
                        s.planId === "Enterprise" 
                          ? "bg-purple-950/40 text-purple-400 border border-purple-800/40" 
                          : s.planId === "Pro"
                          ? "bg-cyan-950/40 text-cyan-400 border border-cyan-800/40"
                          : "bg-slate-800/50 text-slate-400"
                      }`}>
                        {s.planId}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 capitalize">{s.billingPeriod} cycle</td>
                    <td className="p-4 font-mono text-[11px] text-slate-400">
                      {s.currentPeriodEnd ? new Date(s.currentPeriodEnd).toISOString().split("T")[0] : "Infinity"}
                    </td>
                    <td className="p-4 text-right">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono leading-none ${
                        s.status === "active" 
                          ? "bg-emerald-950/30 text-emerald-400 border border-emerald-800/45" 
                          : s.status === "past_due"
                          ? "bg-amber-950/30 text-amber-400 border border-amber-800/45"
                          : "bg-rose-950/30 text-rose-400 border border-rose-800/45"
                      }`}>
                        {s.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SLA Controls */}
      <div className="xl:col-span-1">
        {selectedSub ? (
          <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6 space-y-6">
            <div>
              <span className="text-[9px] font-mono tracking-widest text-purple-400">SLA OVERWRITE MODULE</span>
              <h3 className="text-base font-bold text-white tracking-tight">{selectedSub.email || "Offline User Node"}</h3>
              <p className="text-[10px] text-slate-500 font-mono">{selectedSub.userId}</p>
            </div>

            <div className="border-t border-b border-slate-800/60 py-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Interval End:</span>
                <span className="font-mono text-white text-[11px] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                  {selectedSub.currentPeriodEnd ? selectedSub.currentPeriodEnd.split("T")[0] : "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Plan Allocation:</span>
                <span className="font-bold text-cyan-400 uppercase text-[10px]">{selectedSub.planId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Manual Refund Marked:</span>
                <span className={`font-mono text-[10px] uppercase ${selectedSub.refunded ? "text-amber-400 font-semibold" : "text-slate-500"}`}>
                  {selectedSub.refunded ? "REFUNDED" : "NO"}
                </span>
              </div>
            </div>

            {/* Extend Buttons */}
            <div className="space-y-4">
              <h4 className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-500" /> DURATION CONTROLS
              </h4>
              
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleExtendDuration(selectedSub, 30)}
                  className="py-2.5 rounded-xl text-[10px] font-mono border border-slate-800 bg-slate-900/60 hover:text-white hover:border-slate-750 transition-all cursor-pointer"
                >
                  +30 EXTRA DAYS
                </button>
                <button
                  onClick={() => handleExtendDuration(selectedSub, 90)}
                  className="py-2.5 rounded-xl text-[10px] font-mono border border-slate-800 bg-slate-900/60 hover:text-white hover:border-slate-750 transition-all cursor-pointer"
                >
                  +90 EXTRA DAYS
                </button>
              </div>

              {/* Status overrides */}
              <div className="pt-2 border-t border-slate-800/60 space-y-2">
                <h4 className="text-xs font-mono text-slate-400">MANUAL STATE ACTIONS</h4>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleStatusChange(selectedSub, "active")}
                    className={`py-2 rounded-xl text-[10px] font-mono border cursor-pointer ${selectedSub.status === "active" ? "bg-emerald-950/30 border-emerald-800/40 text-emerald-400" : "bg-slate-900/60 border-slate-800 text-slate-400"}`}
                  >
                    FORCE ACTIVE
                  </button>
                  <button
                    onClick={() => handleStatusChange(selectedSub, "past_due")}
                    className={`py-2 rounded-xl text-[10px] font-mono border cursor-pointer ${selectedSub.status === "past_due" ? "bg-amber-950/30 border-amber-800/40 text-amber-400" : "bg-slate-900/60 border-slate-800 text-slate-400"}`}
                  >
                    MARK PAST_DUE
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 pt-2">
                  <button
                    onClick={() => handleRefundToggle(selectedSub)}
                    className={`py-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      selectedSub.refunded
                        ? "bg-slate-900 border-slate-800 text-slate-500"
                        : "bg-amber-950/65 border border-amber-900/50 text-amber-400 hover:bg-amber-900"
                    }`}
                  >
                    <DollarSign className="w-4 h-4" /> {selectedSub.refunded ? "UNMARK MANUAL REFUND" : "MARK REFUND (MANUAL OVERRIDE)"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-950/10 border border-dashed border-slate-800 rounded-3xl p-8 text-center text-slate-500 min-h-[300px] flex flex-col items-center justify-center">
            <HeartCrack className="w-8 h-8 text-slate-600 mb-3 animate-pulse" />
            <p className="text-xs font-mono">NO ACTIVE SLA RECORD SELECTED</p>
            <p className="text-[11px] text-slate-500 mt-1 max-w-[200px]">Highlight a specific subscription node to load manual overrides.</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Compile reference injection
(SubscriptionsPage as any).getMockSubscriptions = () => {
  return [
    { id: "usr-4512", userId: "usr-4512", email: "fatma@othman.co.tz", planId: "Pro", status: "active", billingPeriod: "monthly", currentPeriodStart: "2026-06-01T00:00:00Z", currentPeriodEnd: "2026-07-01T00:00:00Z", refunded: false },
    { id: "usr-1102", userId: "usr-1102", email: "khalfan@salim-ventures.com", planId: "Enterprise", status: "active", billingPeriod: "yearly", currentPeriodStart: "2026-05-15T00:00:00Z", currentPeriodEnd: "2027-05-15T00:00:00Z", refunded: false },
    { id: "usr-9811", userId: "usr-9811", email: "idris@mkwawa.org", planId: "Free", status: "canceled", billingPeriod: "monthly", currentPeriodStart: "2026-06-11T00:00:00Z", currentPeriodEnd: "2026-07-11T00:00:00Z", refunded: false },
    { id: "usr-2904", userId: "usr-2904", email: "siza.charles@gmail.com", planId: "Pro", status: "active", billingPeriod: "monthly", currentPeriodStart: "2026-05-22T00:00:00Z", currentPeriodEnd: "2026-06-22T00:00:00Z", refunded: false },
    { id: "usr-8199", userId: "usr-8199", email: "mwasu.alpha@agency.co.tz", planId: "Enterprise", status: "past_due", billingPeriod: "monthly", currentPeriodStart: "2026-05-01T00:00:00Z", currentPeriodEnd: "2026-06-01T00:00:00Z", refunded: false }
  ];
};
