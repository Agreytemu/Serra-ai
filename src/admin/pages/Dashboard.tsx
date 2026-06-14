/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { 
  Users, Award, DollarSign, AlertCircle, TrendingDown, PieChart as PieIcon,
  Search, RefreshCw, Layers, ArrowUpRight, ArrowDownRight, Activity
} from "lucide-react";
import { RevenueService, SubscriptionMetrics, InvoiceData } from "../services/revenueService";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

interface DashboardProps {
  onNavigate: (view: string) => void;
}

const mockChartData = [
  { month: "Jan", revenue: 850000, subscribers: 18 },
  { month: "Feb", revenue: 1100000, subscribers: 24 },
  { month: "Mar", revenue: 1550000, subscribers: 31 },
  { month: "Apr", revenue: 1950000, subscribers: 40 },
  { month: "May", revenue: 2200000, subscribers: 48 },
  { month: "Jun", revenue: 2470000, subscribers: 52 }
];

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [metrics, setMetrics] = useState<SubscriptionMetrics | null>(null);
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const liveMetrics = await RevenueService.fetchMetrics();
      const liveInvoices = await RevenueService.fetchInvoices();
      setMetrics(liveMetrics);
      setInvoices(liveInvoices.slice(0, 4)); // Show recent top 4
    } catch (err) {
      console.error("Failed to load dashboard statistics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading || !metrics) {
    return (
      <div className="flex flex-col items-center justify-center p-12 min-h-[300px]">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
        <span className="font-mono text-xs text-slate-500">AGGREGATING LIVE COGNITIVE METRICS...</span>
      </div>
    );
  }

  const freePercentage = Math.round((metrics.freeUsersCount / metrics.totalUsers) * 100) || 0;
  const paidPercentage = 100 - freePercentage;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">SaaS Performance Center</h2>
          <p className="text-xs text-slate-400">Tanzania billing gateways and AI workspace metrics dashboard.</p>
        </div>
        <button 
          onClick={loadData}
          id="btn-refresh-dash"
          className="flex items-center gap-2 px-3 py-1.5 self-start md:self-auto rounded-lg text-xs font-mono border border-slate-800 bg-slate-900/40 text-slate-300 hover:bg-slate-800 hover:text-white transition-all cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> RE-CALCULATE METRICS
        </button>
      </div>

      {/* 1. SaaS Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Total Users */}
        <div id="metric-users" className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">USERS</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <div className="text-xl font-black text-white">{metrics.totalUsers}</div>
            <div className="flex items-center text-[10px] text-emerald-400 mt-1">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              <span>+14.2%</span>
            </div>
          </div>
        </div>

        {/* Active Subscriptions */}
        <div id="metric-subs" className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">RECURRING</span>
            <Award className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <div className="text-xl font-black text-white">{metrics.activeSubscriptions}</div>
            <div className="flex items-center text-[10px] text-emerald-400 mt-1">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              <span>+21.4%</span>
            </div>
          </div>
        </div>

        {/* Monthly Revenue */}
        <div id="metric-revenue" className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4 flex flex-col justify-between md:col-span-1 lg:col-span-1 xl:col-span-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">MRR (ESTIMATE TZS)</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="text-xl font-black text-white">{metrics.monthlyRevenueTZS.toLocaleString()} TZS</div>
            <div className="flex items-center text-[10px] text-emerald-400 mt-1">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              <span>+18.5% Growth</span>
            </div>
          </div>
        </div>

        {/* Failed Payments */}
        <div id="metric-failed" className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">DECLINES</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <div className="text-xl font-black text-rose-400">{metrics.failedPaymentsCount}</div>
            <div className="flex items-center text-[10px] text-rose-300 mt-1">
              <span>Failed gateway events</span>
            </div>
          </div>
        </div>

        {/* Churn Rate */}
        <div id="metric-churn" className="bg-slate-950/40 border border-slate-800/60 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">CHURN RATE</span>
            <TrendingDown className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="text-xl font-black text-white">{metrics.churnRateEstimate}%</div>
            <div className="flex items-center text-[10px] text-emerald-400 mt-1">
              <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
              <span>-0.4% Low</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Graphical area & distribution logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core Revenue Trend */}
        <div className="lg:col-span-2 bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-white font-sans tracking-tight">Active Income Trajectory</h3>
              <p className="text-[11px] text-slate-400">Aggregated revenue values across standard payment epochs.</p>
            </div>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/30 px-2 py-1 rounded-md border border-cyan-800/40">TZS DOMAIN</span>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0b0f19", border: "1px solid #1e293b", borderRadius: "12px", color: "#fff" }}
                  labelStyle={{ color: "#64748b", fontWeight: "bold" }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#00f0ff" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Enterprise plan segmentation */}
        <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white font-sans tracking-tight">Plan Distribution</h3>
              <PieIcon className="w-4 h-4 text-purple-400" />
            </div>

            <div className="space-y-4">
              {/* Enterprise */}
              <div id="plan-seg-enterprise" className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Enterprise Elite</span>
                  <span className="font-mono text-white text-[11px] font-bold">{metrics.enterpriseUsersCount} Users</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-cyan-450 bg-cyan-500 rounded-full" style={{ width: `${Math.round((metrics.enterpriseUsersCount / metrics.totalUsers) * 100)}%` }} />
                </div>
              </div>

              {/* Pro */}
              <div id="plan-seg-pro" className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Pro Catalyst</span>
                  <span className="font-mono text-white text-[11px] font-bold">{metrics.proUsersCount} Users</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: `${Math.round((metrics.proUsersCount / metrics.totalUsers) * 100)}%` }} />
                </div>
              </div>

              {/* Free */}
              <div id="plan-seg-free" className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Free Sandbox</span>
                  <span className="font-mono text-white text-[11px] font-bold">{metrics.freeUsersCount} Users</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-600 rounded-full" style={{ width: `${Math.round((metrics.freeUsersCount / metrics.totalUsers) * 100)}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800/60 pt-4 mt-6">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Monetization Conversion:</span>
              <strong className="text-emerald-400">{paidPercentage}% Users</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Receipts Invoices */}
      <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white font-sans">Recent Billing Transactions</h3>
            <p className="text-[11px] text-slate-400">Dynamic system invoices processed by ClickPesa & Stripe.</p>
          </div>
          <button 
            onClick={() => onNavigate("revenue")}
            id="btn-all-txs"
            className="text-xs text-cyan-400 border border-cyan-500/20 px-2.5 py-1 rounded-lg hover:bg-cyan-950/30 transition-all font-mono"
          >
            ALL TRANSACTIONS
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-slate-500 uppercase text-[10px]">
                <th className="py-2">TXID</th>
                <th className="py-2">CUSTOMER</th>
                <th className="py-2">PLAN</th>
                <th className="py-2">AMOUNT</th>
                <th className="py-2">DATE</th>
                <th className="py-2 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-900/10">
                  <td className="py-2.5 font-mono text-cyan-400 text-[11px]">{inv.id}</td>
                  <td className="py-2.5 font-medium text-white">{inv.customerName || "System Client"}</td>
                  <td className="py-2.5">{inv.planName}</td>
                  <td className="py-2.5 font-mono font-semibold text-slate-300">{inv.amount}</td>
                  <td className="py-2.5 text-slate-500">{inv.date}</td>
                  <td className="py-2.5 text-right">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono leading-none ${
                      inv.status === "paid" 
                        ? "bg-emerald-950/30 text-emerald-400 border border-emerald-800/45" 
                        : inv.status === "failed"
                        ? "bg-rose-950/30 text-rose-400 border border-rose-800/45"
                        : "bg-slate-800/50 text-slate-400"
                    }`}>
                      {inv.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
