/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getFirestore, FieldValue } from "firebase-admin/firestore";

export type ServerLogType = "login" | "payment" | "api_usage" | "error" | "subscription_change";

export interface SystemLogPayload {
  userId: string;
  userEmail: string;
  type: ServerLogType;
  description: string;
  metadata?: Record<string, any>;
}

export class LogService {
  /**
   * Logs a security or workflow action to Firestore audit database
   */
  public static async logEvent(payload: SystemLogPayload): Promise<void> {
    const { userId, userEmail, type, description, metadata } = payload;
    
    try {
      const db = getFirestore();
      const logsCollection = db.collection("system_logs");
      
      const logDoc = {
        userId,
        userEmail,
        type,
        description,
        timestamp: new Date().toISOString(),
        serverCreatedAt: FieldValue.serverTimestamp(),
        metadata: metadata || {}
      };

      await logsCollection.add(logDoc);
      console.log(`[LogService - ${type}] logged successfully: ${description}`);
    } catch (err) {
      console.error("[LogService] Critical Error failing to log system event to Firestore:", err);
    }
  }
}
