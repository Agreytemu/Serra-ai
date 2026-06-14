/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import { getAdminRole, AdminRole, hasPermission } from "../auth/adminAuth";

export interface UseAdminResult {
  isAdminLoading: boolean;
  isAdmin: boolean;
  adminRole: AdminRole | null;
  verifyPermission: (required: AdminRole | AdminRole[]) => boolean;
}

export function useAdmin(): UseAdminResult {
  const authContext = useContext(AuthContext);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [isAdminLoading, setIsAdminLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    async function checkRole() {
      if (!authContext?.firebaseUser) {
        setAdminRole(null);
        setIsAdminLoading(false);
        return;
      }

      setIsAdminLoading(true);
      try {
        const role = await getAdminRole(
          authContext.firebaseUser.uid,
          authContext.firebaseUser.email
        );
        if (active) {
          setAdminRole(role);
        }
      } catch (err) {
        console.error("Failed to fetch admin role state:", err);
        if (active) {
          setAdminRole(null);
        }
      } finally {
        if (active) {
          setIsAdminLoading(false);
        }
      }
    }

    checkRole();

    return () => {
      active = false;
    };
  }, [authContext?.firebaseUser]);

  const verifyPermission = (required: AdminRole | AdminRole[]): boolean => {
    if (!adminRole) return false;
    return hasPermission(adminRole, required);
  };

  return {
    isAdminLoading,
    isAdmin: adminRole !== null,
    adminRole,
    verifyPermission,
  };
}
