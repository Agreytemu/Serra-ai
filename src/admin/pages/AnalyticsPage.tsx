/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  TrendingUp, BarChart, Layers, HelpCircle, RefreshCw, Sparkles, DollarSign,
  Briefcase, Percent, UserCheck, AlertTriangle
} from "lucide-react";
import { ResponsiveContainer, BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { AnalyticsService, ServerCostMetrics, UsageFrequency, EnterpriseHeavyUser } from "../../../server/src/services/analyticsService";

const mockUsageFrequency: UsageFrequency[] = [
  { feature: "Balanced Mode", callsCount: 3241, popularitySharePercentage: 42.1 },
  { feature: "Coding Mode", callsCount: 1980, popularitySharePercentage: 25.7 },
  { feature: "Research Deep Scan", callsCount: 1390, popularitySharePercentage: 18.0 },
  { feature: "Vision Multimodal", callsCount: 650, popularitySharePercentage: 8.4 },
  { feature: "Workspace Drive Docs", callsCount: 442, popularitySharePercentage: 5.8 }
];

const mockHeavyUsers: EnterpriseHeavyUser[] = [
  { userId: "usr-2904", email: "siza.charles@gmail.com", totalPrompts: 490, estimatedTokens: 4500000, abusiveAnomalyIndex: 12 },
  { userId: "usr-8199", email: "mwasu.alpha@agency.co.tz", totalPrompts: 1420, estimatedTokens: 18450000, abusiveAnomalyIndex: 84 },
  { userId: "usr-1209", email: "finance-bot@dar-tech.net", totalPrompts: 890, estimatedTokens: 11050000, abusiveAnomalyIndex: 56 },
  { userId: "usr-0411", email: "jumanne.m@mbalizi.edu", totalPrompts: 122, estimatedTokens: 890000, abusiveAnomalyIndex: 4 }
];

export const AnalyticsPage: React.FC = () => {
  // Approximate aggregate metrics across active nodes
  const grossMRR = 2470000; // TZS
  const costUSDEstimate = 104.5; 
  const costTZSEstimate = costUSDEstimate * 2600; // 271,700 TZS
  const netProfitTZS = grossMRR - costTZSEstimate;
  const netMargin = Math.round((netProfitTZS / grossMRR) * 100);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Intelligence & BI Analyst</h2>
          <p className="text-xs text-slate-400">Deep cost-modeling, Gemini token usage metrics, and net SaaS margins.</p>
        </div>
      </div>

      {/* Margins Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Gross Revenue */}
        <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-5">
          <span className="text-[10px] font-mono tracking-wider text-slate-400 block uppercase">GROSS MRR REVENUE</span>
          <div className="text-xl font-bold text-white mt-2 font-mono">{grossMRR.toLocaleString()} TZS</div>
          <span className="text-[10px] text-slate-500 font-sans block mt-1">Direct card gateway settle values</span>
        </div>

        {/* AI tokens API costs */}
        <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-5">
          <span className="text-[10px] font-mono tracking-wider text-slate-400 block uppercase">GEMINI API OVERHEAD (ESTIMATE)</span>
          <div className="text-xl font-bold text-rose-400 mt-2 font-mono">{costTZSEstimate.toLocaleString()} TZS</div>
          <span className="text-[10px] text-slate-500 block mt-1">${costUSDEstimate.toFixed(2)} USD processing cost</span>
        </div>

        {/* Net Profit */}
        <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-5">
          <span className="text-[10px] font-mono tracking-wider text-slate-400 block uppercase">NET GENERAL MARGINS</span>
          <div className="text-xl font-bold text-emerald-400 mt-2 font-mono">{netProfitTZS.toLocaleString()} TZS</div>
          <span className="text-[10px] text-emerald-400 block mt-1">High-profit margin cloud model</span>
        </div>

        {/* Margin percent */}
        <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-5">
          <span className="text-[10px] font-mono tracking-wider text-slate-400 block uppercase">MARGIN CAPACITY %</span>
          <div className="text-xl font-bold text-cyan-400 mt-2 font-mono">{netMargin}%</div>
          <span className="text-[10px] text-slate-500 block mt-1">Extremely resilient cost-to-income balance</span>
        </div>
      </div>

      {/* Feature usage charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Column */}
        <div className="lg:col-span-2 bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white font-sans flex items-center gap-1.5">
              <BarChart className="w-4 h-4 text-cyan-400" /> Mode Popularity Frequencies
            </h3>
            <span className="text-[10px] font-mono text-slate-500 uppercase">CALL ACCUMULATIONS</span>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart data={mockUsageFrequency} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="feature" stroke="#64748b" fontSize={9} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0b0f19", border: "1px solid #1e293b", borderRadius: "12px", color: "#fff" }}
                  labelStyle={{ color: "#64748b", fontWeight: "bold" }}
                />
                <Bar dataKey="callsCount" fill="#9333ea" radius={[4, 4, 0, 0]} />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Feature listings mapping */}
        <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white mb-4">Feature Segment Shares</h3>
            <div className="space-y-3.5">
              {mockUsageFrequency.map((f, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: i === 0 ? "#06b6d4" : i === 1 ? "#a855f7" : i === 2 ? "#e11d48" : "#64748b" }} />
                    <span className="text-slate-300 font-medium">{f.feature}</span>
                  </div>
                  <span className="font-mono text-slate-400">{f.popularitySharePercentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Heavy usage anomaly scanners */}
      <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Active Heavy Usage & Abuse Watch
            </h3>
            <p className="text-[11px] text-slate-400">Zero-Trust monitoring evaluating potential API quota bypasses and bot vectors.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-slate-500 uppercase text-[10px] bg-slate-950/40">
                <th className="p-4">USER EMAIL ADDRESS</th>
                <th className="p-4">CORE CHATS ROUTED</th>
                <th className="p-4">TOTAL ESTIMATED TOKENS</th>
                <th className="p-4">ESTIMATED COMPUTE USD</th>
                <th className="p-4 text-right">ANOMALY INDEX</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {mockHeavyUsers.map((hu) => (
                <tr key={hu.userId} className="hover:bg-slate-900/10 transition-all">
                  <td className="p-4 font-semibold text-white">
                    <div>{hu.email}</div>
                    <div className="text-[9px] text-slate-500 font-mono mt-0.5">{hu.userId}</div>
                  </td>
                  <td className="p-4 font-mono">{hu.totalPrompts.toLocaleString()} queries</td>
                  <td className="p-4 font-mono text-slate-300">{hu.estimatedTokens.toLocaleString()} tokens</td>
                  <td className="p-4 font-mono text-cyan-400">
                    ${((hu.estimatedTokens / 1000000) * 0.15).toFixed(2)} USD
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <div className="h-1.5 w-16 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${hu.abusiveAnomalyIndex > 75 ? "bg-rose-500" : hu.abusiveAnomalyIndex > 40 ? "bg-amber-500" : "bg-emerald-500"}`}
                          style={{ width: `${hu.abusiveAnomalyIndex}%` }}
                        />
                      </div>
                      <span className={`font-mono text-[11px] font-bold ${hu.abusiveAnomalyIndex > 75 ? "text-rose-400" : hu.abusiveAnomalyIndex > 40 ? "text-amber-404 text-amber-400" : "text-emerald-400"}`}>
                        {hu.abusiveAnomalyIndex}%
                      </span>
                    </div>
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
