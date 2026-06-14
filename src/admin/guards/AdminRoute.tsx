/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { useAdmin } from "../hooks/useAdmin";
import { AdminRole } from "../auth/adminAuth";
import { ShieldAlert, Loader } from "lucide-react";

interface AdminRouteProps {
  children: React.ReactNode;
  requiredRole?: AdminRole | AdminRole[];
}

export const AdminRoute: React.FC<AdminRouteProps> = ({ children, requiredRole }) => {
  const { isAdminLoading, isAdmin, adminRole, verifyPermission } = useAdmin();

  if (isAdminLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] h-full p-8 text-center text-slate-400">
        <Loader className="w-8 h-8 animate-spin text-cyan-400 mb-4" />
        <p className="font-mono text-xs tracking-widest text-slate-500 uppercase">
          SECURE PROTOCOL VERIFICATION ACTIVE...
        </p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] h-full p-8 text-center bg-slate-950/40 border border-red-950/40 rounded-3xl m-4">
        <ShieldAlert className="w-16 h-16 text-rose-500 mb-6 animate-pulse" />
        <h1 className="text-xl font-bold text-white mb-2 font-sans tracking-tight">
          Admin Firewall Blocked Request
        </h1>
        <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
          Your active workspace identity does not possess administrative privileges needed to decrypt this terminal interface.
        </p>
        <div className="font-mono text-[10px] bg-red-950/20 px-3 py-1.5 rounded-lg border border-rose-950/30 text-rose-400 max-w-sm whitespace-pre-wrap">
          IDENTITY_VIOLATION_SIGNAL: ACCESS_DENIED
        </div>
      </div>
    );
  }

  // Check role-based permission
  if (requiredRole && !verifyPermission(requiredRole)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] h-full p-8 text-center bg-slate-950/40 border border-amber-950/40 rounded-3xl m-4">
        <ShieldAlert className="w-16 h-16 text-amber-500 mb-6" />
        <h1 className="text-xl font-bold text-white mb-2 font-sans tracking-tight">
          Insufficient Clearances
        </h1>
        <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
          Your role is registered as <strong className="text-amber-400 capitalize">{adminRole?.replace("_", " ")}</strong>. However, the requested console layer requires a higher clearance level: <strong className="text-cyan-400">{Array.isArray(requiredRole) ? requiredRole.join(", ") : requiredRole}</strong>.
        </p>
        <div className="font-mono text-[10px] bg-amber-950/20 px-3 py-1.5 rounded-lg border border-amber-950/30 text-amber-500 max-w-sm whitespace-pre-wrap">
          ROLE_CLEARANCE_UNDERLEVEL: RBAC_RESTRICTION
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
