/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { RevenueService, InvoiceData } from "../services/revenueService";
import { 
  DollarSign, Search, ShieldCheck, TrendingUp, RefreshCw, Layers, ArrowUpRight, BarChart 
} from "lucide-react";

export const RevenuePage: React.FC = () => {
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const loadInvoices = async () => {
    setLoading(true);
    try {
      const data = await RevenueService.fetchInvoices();
      setInvoices(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const totalCalculatedRevenue = invoices
    .filter((inv) => inv.status === "paid")
    .reduce((accum, inv) => {
      const parsedNum = parseFloat(inv.amount.replace(/[^0-9.]/g, ""));
      return accum + (isNaN(parsedNum) ? 0 : parsedNum);
    }, 0);

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch = 
      (inv.customerName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.planName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 min-h-[300px]">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mb-3" />
        <span className="font-mono text-xs text-slate-500">AGGREGATING CLICKPESA TRANSACTION LEDGERS...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Revenue Grid Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-950/40 border border-emerald-800/30 flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-400 block">TOTAL TZS SETTLED RECEIVED</span>
            <div className="text-xl font-black text-white mt-0.5">{totalCalculatedRevenue.toLocaleString()} TZS</div>
            <span className="text-[10px] text-emerald-400 flex items-center gap-0.5 mt-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" /> Direct MRR Clearings
            </span>
          </div>
        </div>

        <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-950/40 border border-cyan-800/30 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-400 block">GATEWAY COMPLIANCE STATUS</span>
            <div className="text-sm font-bold text-white mt-1">ClickPesa Active Sync</div>
            <span className="text-[10px] text-slate-400 font-mono block mt-1">Latencies: ~120ms (Tanzania Sub)</span>
          </div>
        </div>

        <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-950/40 border border-purple-800/30 flex items-center justify-center">
            <BarChart className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-400 block">CONVERSION INTEGRITY INDEX</span>
            <div className="text-xl font-black text-white mt-0.5">92.4%</div>
            <span className="text-[10px] text-emerald-400 block mt-0.5">Successful invoice settlements</span>
          </div>
        </div>
      </div>

      {/* Tables section */}
      <div className="bg-slate-950/20 border border-slate-800/60 rounded-3xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-sm font-bold text-white font-sans">Payment Ledger Transaction Logs</h3>
            <p className="text-[11px] text-slate-400">Audit receipt lists synchronizing live stripe-transactions or ClickPesa clearings.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search transaction..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-950 border border-slate-805 border-slate-800 rounded-xl py-1.5 pl-8 pr-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-all placeholder:text-slate-500"
              />
            </div>

            {/* Selector */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-xl py-1.5 px-2.5 text-xs text-slate-300 focus:outline-none"
            >
              <option value="all">All Gate States</option>
              <option value="paid">PAID</option>
              <option value="failed">FAILED</option>
              <option value="refunded">REFUNDED</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead>
              <tr className="border-b border-slate-800 font-mono text-slate-500 uppercase text-[10px] bg-slate-950/40">
                <th className="p-4">TRANSACTION REFERENCE</th>
                <th className="p-4">CLIENT IDENTITY</th>
                <th className="p-4">RECURRING PLAN</th>
                <th className="p-4">AMOUNT</th>
                <th className="p-4">CLEAR TIME</th>
                <th className="p-4 text-right">GATE STATE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {filteredInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-900/10 transition-all">
                  <td className="p-4 font-mono text-cyan-400 text-[11px]">{inv.id}</td>
                  <td className="p-4 font-medium text-white">{inv.customerName || "System Merchant Client"}</td>
                  <td className="p-4">{inv.planName}</td>
                  <td className="p-4 font-mono font-bold text-slate-200">{inv.amount}</td>
                  <td className="p-4 text-slate-400">{inv.date}</td>
                  <td className="p-4 text-right">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-mono leading-none ${
                      inv.status === "paid" 
                        ? "bg-emerald-950/30 text-emerald-400 border border-emerald-800/45" 
                        : inv.status === "failed"
                        ? "bg-rose-950/30 text-rose-400 border border-rose-800/45"
                        : "bg-amber-950/30 text-amber-400 border border-amber-800/45"
                    }`}>
                      {inv.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 font-mono">
                    NO COMPLIANT INVOICES CORRELATE WITH SELECTION PARAMETERS.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
