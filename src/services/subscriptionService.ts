/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserSubscription {
  userId: string;
  planId: "Free" | "Pro" | "Enterprise";
  status: "active" | "canceled" | "trialing" | "past_due";
  stripeSubscriptionId?: string;
  stripeCustomerId?: string;
  billingPeriod: "monthly" | "yearly";
  currentPeriodStart: string;
  currentPeriodEnd: string;
  trialEndsAt?: string;
}

export interface QuotaLimits {
  messagesPerDay: number;
  tokensPerDay: number;
  fileUploadSizeMaxMB: number;
  visionRequestsPerDay: number;
  voiceMsPerDay: number;
}

export interface CurrentUsage {
  messages: number;
  tokens: number;
  files: number;
  vision: number;
  voiceMs: number;
}

export interface BillingLimitsResponse {
  activePlan: "Free" | "Pro" | "Enterprise";
  status: string;
  limits: QuotaLimits;
  currentUsage: CurrentUsage;
}

export class SubscriptionService {
  /**
   * Fetch user's current subscription status
   */
  public static async getSubscription(userId: string): Promise<UserSubscription> {
    const response = await fetch(`/api/billing/subscription?userId=${encodeURIComponent(userId)}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId
      }
    });
    if (!response.ok) {
      throw new Error("Failed to load subscription metrics");
    }
    const data = await response.json();
    return data.subscription;
  }

  /**
   * Request checkout portal gateway
   */
  public static async createCheckoutSession(
    userId: string,
    planId: "Pro" | "Enterprise",
    billingPeriod: "monthly" | "yearly",
    successUrl: string,
    cancelUrl: string
  ): Promise<{ checkoutUrl: string; isMock: boolean }> {
    const response = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId
      },
      body: JSON.stringify({ userId, planId, billingPeriod, successUrl, cancelUrl })
    });
    if (!response.ok) {
      throw new Error("Payment session generation failed");
    }
    return response.json();
  }

  /**
   * Request active quota limits and daily usage logs
   */
  public static async getBillingLimits(userId: string): Promise<BillingLimitsResponse> {
    const response = await fetch(`/api/billing/limits?userId=${encodeURIComponent(userId)}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId
      }
    });
    if (!response.ok) {
      throw new Error("Quota tracking stats failed to fetch");
    }
    return response.json();
  }

  /**
   * Cancel subscription tier plans
   */
  public static async cancelSubscription(userId: string): Promise<{ revertedTo: string }> {
    const response = await fetch("/api/billing/cancel", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId
      },
      body: JSON.stringify({ userId })
    });
    if (!response.ok) {
      throw new Error("Cancellation processing failed");
    }
    return response.json();
  }
}
