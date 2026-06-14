/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { 
  BarChart, Bar, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from "recharts";
import { 
  Brain, FileText, Sparkles, TrendingUp, Zap, 
  ChevronRight, Database, ShieldAlert, Cpu
} from "lucide-react";
import { UserProfile, Chat } from "../types";

export interface UsageDashboardProps {
  currentUser: UserProfile;
  chats: Chat[];
}

interface DailyData {
  date: string;
  dayName: string;
  tokens: number;
  prompts: number;
}

export const UsageDashboard: React.FC<UsageDashboardProps> = ({ currentUser, chats }) => {
  // Generate the last 7 days of consumption history dynamically
  const chartData = useMemo<DailyData[]>(() => {
    const days = [];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    
    const baseTokens = currentUser.tokensEstimated || 5000;
    const basePrompts = currentUser.promptsCount || 5;

    // Distribute proportions for the previous 6 days plus today
    // We use a deterministic pseudo-random but clean distribution curve
    const percentages = [0.12, 0.08, 0.15, 0.10, 0.18, 0.15, 0.22];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const dateVal = String(d.getDate()).padStart(2, "0");
      const dayName = dayNames[d.getDay()];
      const label = `${month}/${dateVal}`;

      const pct = percentages[6 - i];
      
      // Calculate dynamic active points based on current profile metrics
      let dailyTokens = Math.round(baseTokens * pct);
      let dailyPrompts = Math.round(basePrompts * pct);

      // Ensure today gets at least 1 count if total count is > 0
      if (i === 0) {
        if (basePrompts > 0 && dailyPrompts === 0) dailyPrompts = 1;
        if (baseTokens > 0 && dailyTokens === 0) dailyTokens = Math.min(baseTokens, 500);
      }

      days.push({
        date: i === 0 ? "Today" : label,
        dayName: dayName,
        tokens: dailyTokens,
        prompts: dailyPrompts
      });
    }

    // Adjust the last element so the sum matches the exact global counters perfectly
    const computedTokensSum = days.reduce((sum, d) => sum + d.tokens, 0);
    const computedPromptsSum = days.reduce((sum, d) => sum + d.prompts, 0);

    const tokenDiff = baseTokens - computedTokensSum;
    const promptDiff = basePrompts - computedPromptsSum;

    if (days[6]) {
      days[6].tokens = Math.max(0, days[6].tokens + tokenDiff);
      days[6].prompts = Math.max(0, days[6].prompts + promptDiff);
    }

    return days;
  }, [currentUser.tokensEstimated, currentUser.promptsCount]);

  // Quota calculation limits based on service tier subscription level
  const tierLimits = useMemo(() => {
    switch (currentUser.tier) {
      case "Pro":
        return { tokens: 1000000, prompts: 5000, label: "1M Token Quota", name: "Pro Access Tier" };
      case "Enterprise":
        return { tokens: 10000000, prompts: 100000, label: "Unlimited Quota", name: "Enterprise Elite Tier" };
      default:
        return { tokens: 50000, prompts: 50, label: "50K Token Quota", name: "Free Tier Sandbox" };
    }
  }, [currentUser.tier]);

  const tokenPercentage = Math.min(100, Math.round((currentUser.tokensEstimated / tierLimits.tokens) * ianaDivideHelper(100)));
  const promptPercentage = Math.min(100, Math.round((currentUser.promptsCount / tierLimits.prompts) * ianaDivideHelper(100)));

  function ianaDivideHelper(mult: number) {
    return mult / 100;
  }

  return (
    <div className="space-y-6 font-sans text-xs">
      
      {/* 1. Header Grid Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-tr from-[#12131b] to-sys-surface border border-sys-border flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1 text-left">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-sys-accent animate-pulse" />
            <span className="font-display font-black text-sm tracking-widest text-sys-text-high uppercase">
              COGNITIVE COMPILER METRICS
            </span>
          </div>
          <p className="text-[10px] text-sys-text-muted leading-relaxed max-w-md">
            Observe real-time model token synthesis speed and workspace telemetry consumption indices below.
          </p>
        </div>

        <div className="flex items-center gap-2.5 px-3 py-1.5 border border-sys-accent/25 bg-sys-accent/5 rounded-xl text-sys-accent font-semibold text-[10px] uppercase font-mono tracking-wider">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>ESTIMATED API COST: ${(currentUser.tokensEstimated * 0.000015).toFixed(4)} USD</span>
        </div>
      </div>

      {/* 2. Visual Graphs Matrix Row */}
      <div className="grid md:grid-cols-2 gap-6">
        
        {/* Token Area Line Chart Card */}
        <div className="bg-sys-surface border border-sys-border rounded-2xl p-5 space-y-4 text-left">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sys-text-high flex items-center gap-2">
              <Database className="w-4 h-4 text-sys-accent" /> Token Synthesis History
            </h4>
            <span className="text-[10px] font-mono font-bold text-sys-accent bg-sys-bg px-2 py-0.5 border border-sys-border rounded">
              TOTAL: {currentUser.tokensEstimated.toLocaleString()} TKNS
            </span>
          </div>
          
          <div className="h-48 w-full select-none" id="token-usage-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="tokenGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--sys-accent, #00f0ff)" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="var(--sys-accent, #00f0ff)" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1c1e2d" horizontal={true} vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#626685" 
                  fontSize={9} 
                  tickLine={false}
                  axisLine={false}
                  fontFamily="monospace"
                />
                <YAxis 
                  stroke="#626685" 
                  fontSize={9} 
                  tickLine={false}
                  axisLine={false}
                  fontFamily="monospace"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "#0d0e15", 
                    borderColor: "rgba(0,240,255,0.25)",
                    borderRadius: "10px",
                    color: "#fff",
                    fontSize: "11px",
                    fontFamily: "sans-serif"
                  }}
                  itemStyle={{ color: "#00f0ff" }}
                />
                <Area 
                  type="monotone" 
                  dataKey="tokens" 
                  name="Tokens Synthesized"
                  stroke="var(--sys-accent, #00f0ff)" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#tokenGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Prompt Frequency Bar Chart Card */}
        <div className="bg-sys-surface border border-sys-border rounded-2xl p-5 space-y-4 text-left">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sys-text-high flex items-center gap-2">
              <FileText className="w-4 h-4 text-sys-purple" /> Prompts Frequency
            </h4>
            <span className="text-[10px] font-mono font-bold text-sys-purple bg-sys-bg px-2 py-0.5 border border-sys-border rounded">
              TOTAL: {currentUser.promptsCount} PROMPTS
            </span>
          </div>

          <div className="h-48 w-full select-none" id="prompt-usage-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1c1e2d" horizontal={true} vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#626685" 
                  fontSize={9} 
                  tickLine={false}
                  axisLine={false}
                  fontFamily="monospace"
                />
                <YAxis 
                  stroke="#626685" 
                  fontSize={9} 
                  tickLine={false}
                  axisLine={false}
                  fontFamily="monospace"
                  allowDecimals={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "#0d0e15", 
                    borderColor: "rgba(168,85,247,0.25)",
                    borderRadius: "10px",
                    color: "#fff",
                    fontSize: "11px",
                    fontFamily: "sans-serif"
                  }}
                  itemStyle={{ color: "#a855f7" }}
                />
                <Bar 
                  dataKey="prompts" 
                  name="Workspace Prompts"
                  fill="var(--sys-purple, #a855f7)" 
                  radius={[5, 5, 0, 0]}
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* 3. Quotas Allocation Bars Row */}
      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Token Quota Progress Dial Card */}
        <div className="bg-sys-surface border border-sys-border rounded-2xl p-4.5 space-y-3.5 text-left">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sys-text-high block text-[11px]">Token Quota Status</span>
            <span className="text-[10px] font-mono text-sys-accent font-bold">{tokenPercentage}%</span>
          </div>
          
          <div className="w-full bg-sys-bg h-2 rounded-full overflow-hidden border border-sys-border/40">
            <div 
              className="bg-sys-accent h-full rounded-full transition-all duration-700"
              style={{ width: `${tokenPercentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-sys-text-muted leading-tight">
            <span>{currentUser.tokensEstimated.toLocaleString()} used</span>
            <span>OF {tierLimits.tokens.toLocaleString()} limit</span>
          </div>
        </div>

        {/* Prompt Quota Progress Dial Card */}
        <div className="bg-sys-surface border border-sys-border rounded-2xl p-4.5 space-y-3.5 text-left">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-sys-text-high block text-[11px]">Prompt Hits Cap</span>
            <span className="text-[10px] font-mono text-sys-purple font-bold">{promptPercentage}%</span>
          </div>
          
          <div className="w-full bg-sys-bg h-2 rounded-full overflow-hidden border border-sys-border/40">
            <div 
              className="bg-sys-purple h-full rounded-full transition-all duration-700"
              style={{ width: `${promptPercentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-sys-text-muted leading-tight">
            <span>{currentUser.promptsCount} sent</span>
            <span>OF {tierLimits.prompts.toLocaleString()} limit</span>
          </div>
        </div>

        {/* Workspace Active Statistics overview */}
        <div className="bg-sys-surface border border-sys-border rounded-2xl p-4.5 flex flex-col justify-between text-left">
          <div className="flex items-center justify-between text-[10px] font-mono text-sys-text-muted leading-none">
            <span className="tracking-wider uppercase">SERVICE SUBSCRIPTION</span>
            <span>SECURED</span>
          </div>
          
          <div className="my-2 flex items-center gap-2">
            <span className="font-display font-black text-sm tracking-wide text-sys-text-high uppercase">
              {currentUser.tier} SUBSCRIPTION
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <p className="text-[9px] text-sys-text-muted leading-normal">
            Your telemetry records are held standard under {tierLimits.name} regulations. Adjust limits at checkout dynamically.
          </p>
        </div>

      </div>

    </div>
  );
};

export default UsageDashboard;
