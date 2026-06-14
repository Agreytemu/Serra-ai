/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../firebase";

export type AdminRole = "super_admin" | "admin" | "support_agent" | "finance_viewer";

export interface AdminSession {
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
}

const BOOTSTRAP_ADMIN_EMAIL = "mbalizistudents@gmail.com";

/**
 * Assesses the user's account against admin schemas
 */
export async function getAdminRole(userId: string, email: string | null): Promise<AdminRole | null> {
  // 1. Bootstrapping check matching metadata context
  if (email === BOOTSTRAP_ADMIN_EMAIL) {
    return "super_admin";
  }

  try {
    // 2. Look up the admins collection
    const adminRef = doc(db, "admins", userId);
    const adminSnap = await getDoc(adminRef);

    if (adminSnap.exists()) {
      const data = adminSnap.data();
      if (data.role) {
        return data.role as AdminRole;
      }
    }

    // 3. Fallback: look up role attribute directly in the user profile document
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const userData = userSnap.data();
      if (userData.role) {
        return userData.role as AdminRole;
      }
    }
  } catch (error) {
    console.error("Error verifying admin credentials:", error);
  }

  return null;
}

/**
 * Validates permission capabilities for RBAC
 */
export function hasPermission(role: AdminRole, requiredRole: AdminRole | AdminRole[]): boolean {
  const hierarchyKeys: Record<AdminRole, number> = {
    super_admin: 4,
    admin: 3,
    support_agent: 2,
    finance_viewer: 1,
  };

  const currentLevel = hierarchyKeys[role] || 0;

  if (Array.isArray(requiredRole)) {
    return requiredRole.some((r) => currentLevel >= (hierarchyKeys[r] || 0));
  }

  return currentLevel >= hierarchyKeys[requiredRole];
}
