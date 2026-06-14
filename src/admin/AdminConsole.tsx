/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { AdminRoute } from "./guards/AdminRoute";
import { Dashboard } from "./pages/Dashboard";
import { UsersPage } from "./pages/UsersPage";
import { SubscriptionsPage } from "./pages/SubscriptionsPage";
import { RevenuePage } from "./pages/RevenuePage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { SystemLogsPage } from "./pages/SystemLogsPage";
import { useAdmin } from "./hooks/useAdmin";
import { 
  ShieldCheck, LayoutDashboard, Users, CreditCard, DollarSign, BarChart2,
  ListCollapse, Activity, Lock, ArrowLeft 
} from "lucide-react";

interface AdminConsoleProps {
  onBackToApp: () => void;
}

export const AdminConsole: React.FC<AdminConsoleProps> = ({ onBackToApp }) => {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const { adminRole } = useAdmin();

  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard onNavigate={(tab) => setActiveTab(tab)} />;
      case "users":
        return (
          <AdminRoute requiredRole={["super_admin", "admin", "support_agent"]}>
            <UsersPage />
          </AdminRoute>
        );
      case "subscriptions":
        return (
          <AdminRoute requiredRole={["super_admin", "admin"]}>
            <SubscriptionsPage />
          </AdminRoute>
        );
      case "revenue":
        return (
          <AdminRoute requiredRole={["super_admin", "admin", "finance_viewer"]}>
            <RevenuePage />
          </AdminRoute>
        );
      case "analytics":
        return (
          <AdminRoute requiredRole={["super_admin", "admin", "finance_viewer"]}>
            <AnalyticsPage />
          </AdminRoute>
        );
      case "logs":
        return (
          <AdminRoute requiredRole="super_admin">
            <SystemLogsPage />
          </AdminRoute>
        );
      default:
        return <Dashboard onNavigate={(tab) => setActiveTab(tab)} />;
    }
  };

  const navItems = [
    { id: "dashboard", label: "Control Center", icon: LayoutDashboard, roles: ["super_admin", "admin", "support_agent", "finance_viewer"] },
    { id: "users", label: "User Accounts", icon: Users, roles: ["super_admin", "admin", "support_agent"] },
    { id: "subscriptions", label: "Billing & Overrides", icon: CreditCard, roles: ["super_admin", "admin"] },
    { id: "revenue", label: "ClickPesa Income", icon: DollarSign, roles: ["super_admin", "admin", "finance_viewer"] },
    { id: "analytics", label: "SaaS Analytics", icon: BarChart2, roles: ["super_admin", "admin", "finance_viewer"] },
    { id: "logs", label: "Audit Telemetries", icon: Activity, roles: ["super_admin"] },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 font-sans text-slate-100 selection:bg-cyan-500 selection:text-black">
      {/* Dynamic Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBackToApp}
            className="p-2 border border-slate-800 bg-slate-900/45 rounded-xl text-slate-400 hover:text-white hover:border-slate-700 hover:scale-105 transition-all cursor-pointer"
            id="btn-back-to-app"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <div className="h-4 w-px bg-slate-850 bg-slate-800" />

          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-950 border border-cyan-800/40">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight">TOTOO AI Administrations</h1>
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block leading-none mt-0.5">
                SECURE CONSOLE SHELL
              </span>
            </div>
          </div>
        </div>

        {/* Identity Token Badge */}
        {adminRole && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono text-slate-400 font-semibold uppercase tracking-wider">
              {adminRole.replace("_", " ")} Clearances
            </span>
          </div>
        )}
      </header>

      {/* Primary Dashboard Grid layout */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Sidebar Nav */}
        <aside className="md:w-64 border-r border-slate-900 px-4 py-6 space-y-2 shrink-0 bg-slate-950">
          <span className="text-[9px] font-mono tracking-widest text-slate-500 px-3 block uppercase mb-4">
            Navigation Terminal
          </span>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const hasRolePermission = adminRole && item.roles.includes(adminRole);

              return (
                <button
                  key={item.id}
                  onClick={() => hasRolePermission && setActiveTab(item.id)}
                  id={`nav-item-${item.id}`}
                  disabled={!hasRolePermission}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                    activeTab === item.id
                      ? "bg-cyan-950/40 border border-cyan-800/45 text-cyan-300"
                      : !hasRolePermission
                      ? "opacity-35 cursor-not-allowed hover:bg-transparent text-slate-600"
                      : "border border-transparent hover:bg-slate-900/50 text-slate-400 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>

                  {!hasRolePermission && (
                    <Lock className="w-3.5 h-3.5 text-slate-700" />
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active viewport frame */}
        <main className="flex-1 p-6 md:p-8 bg-slate-950 overflow-y-auto max-w-7xl mx-auto w-full">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
};
