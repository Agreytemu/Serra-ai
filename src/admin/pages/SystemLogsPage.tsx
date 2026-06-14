/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { RevenueService, ActivityLog } from "../services/revenueService";
import { 
  Activity, Search, ShieldAlert, Key, HelpCircle, RefreshCw, AlertCircle, Ban, CreditCard 
} from "lucide-react";

export const SystemLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const loadLogs = async () => {
    setLoading(true);
    try {
      const liveLogs = await RevenueService.fetchSystemLogs();
      setLogs(liveLogs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      (log.userEmail || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = typeFilter === "all" || log.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const getLogIcon = (type: ActivityLog["type"]) => {
    switch (type) {
      case "login":
        return <Key className="w-3.5 h-3.5 text-emerald-400" />;
      case "payment":
        return <CreditCard className="w-3.5 h-3.5 text-cyan-400" />;
      case "error":
        return <ShieldAlert className="w-3.5 h-3.5 text-rose-500 animate-pulse" />;
      case "subscription_change":
        return <Ban className="w-3.5 h-3.5 text-purple-400" />;
      default:
        return <Activity className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 min-h-[300px]">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
        <span className="font-mono text-xs text-slate-500">POLLING SECURE TERMINAL TRACE FEEDS...</span>
      </div>
    );
  }

  return (
    <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-white font-sans flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" /> Administrative Security Audit Trail
          </h3>
          <p className="text-[11px] text-slate-400">Zero-Trust login validations, Stripe/ClickPesa subscriptions modifications, and API telemetry logs.</p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={loadLogs}
            id="btn-refresh-logs"
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900/60 hover:text-white transition-all cursor-pointer"
            title="Refresh logs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Query selectors */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 bg-slate-950/40 p-4 rounded-2xl border border-slate-900">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search matching email address or exception criteria..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs font-sans text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-300 focus:outline-none"
        >
          <option value="all">Every Event Code</option>
          <option value="login">Security Logins</option>
          <option value="payment">ClickPesa/Stripe Clearings</option>
          <option value="api_usage">Compute API Telemetry</option>
          <option value="error">Exceptions & Faults</option>
          <option value="subscription_change">Billing Status Changes</option>
        </select>
      </div>

      {/* Actual Logs listing */}
      <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
        {filteredLogs.map((log) => (
          <div 
            key={log.id} 
            className="flex flex-col md:flex-row md:items-start justify-between gap-2 p-3.5 bg-slate-950/30 border border-slate-900 rounded-2xl hover:bg-slate-900/10 hover:border-slate-800 transition-all"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 p-1.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center">
                {getLogIcon(log.type)}
              </div>
              <div>
                <div className="text-xs font-semibold text-white flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-cyan-400 text-[10px] bg-cyan-950/10 border border-cyan-900/30 px-1.5 py-0.5 rounded uppercase">
                    {log.type.replace("_", " ")}
                  </span>
                  <span className="text-slate-400 font-mono text-[10px]">{log.userEmail}</span>
                </div>
                <p className="text-xs text-slate-300 font-sans mt-1.5 leading-relaxed">{log.description}</p>
              </div>
            </div>

            <span className="text-[10px] font-mono text-slate-500 whitespace-nowrap pt-1">
              {new Date(log.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        ))}

        {filteredLogs.length === 0 && (
          <div className="text-center py-12 text-slate-500 font-mono text-xs">
            NO CORRELATING LOG TELEMETRIES REGISTERED IN RECENT CACHE RECORDS.
          </div>
        )}
      </div>
    </div>
  );
};
