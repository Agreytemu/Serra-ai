/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

// Replace with target Cloud Run service URL in production
const API_BASE_URL = "https://ais-dev-fk3kaez64fpynee7g6wow2-921142532041.europe-west2.run.app";

export interface MobileMessage {
  id: string;
  role: "user" | "model" | "system";
  content: string;
}

export class MobileApiService {
  public static async getAuthUserId(): Promise<string> {
    const user = await AsyncStorage.getItem("user_profile");
    if (user) {
      const parsed = JSON.parse(user);
      return parsed.id || "usr-mobile-guest";
    }
    return "usr-mobile-guest";
  }

  /**
   * Submits conversation nodes to the server and returns a compiled response
   */
  public static async submitPrompt(messages: MobileMessage[], mode: string = "Balanced"): Promise<string> {
    const userId = await this.getAuthUserId();
    const response = await fetch(`${API_BASE_URL}/api/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId
      },
      body: JSON.stringify({
        messages,
        settings: {
          temperature: mode === "Fast" ? 0.3 : mode === "Coding" ? 0.4 : 0.7,
          systemInstruction: `You are Serra AI responding in ${mode} mode.`
        }
      })
    });

    if (!response.ok) {
      throw new Error("Mobile network connection interrupted");
    }

    // Since SSE can be challenging to manage on React Native without custom event sources,
    // we fallback to structured text parsing or complete buffer reads on mobile view.
    const rawText = await response.text();
    // Parse cumulative texts out of active data lines
    let compiled = "";
    const lines = rawText.split("\n");
    for (const line of lines) {
      if (line.trim().startsWith("data: ")) {
        const payload = line.trim().substring(6);
        if (payload !== "[DONE]") {
          try {
            const parsed = JSON.parse(payload);
            if (parsed.text) {
              compiled += parsed.text;
            }
          } catch {
            // Segment failure ignore
          }
        }
      }
    }

    return compiled || "Speech compile fallback processed successfully.";
  }

  /**
   * Request daily active quotas from server
   */
  public static async getBillingLimits(): Promise<any> {
    const userId = await this.getAuthUserId();
    const response = await fetch(`${API_BASE_URL}/api/billing/limits?userId=${userId}`);
    if (!response.ok) {
      throw new Error("Failed to load quotas matrix");
    }
    return response.json();
  }
}
