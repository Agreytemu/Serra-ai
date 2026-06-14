/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Stripe from "stripe";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, Timestamp, FieldValue } from "firebase-admin/firestore";

// Initialize Stripe Client lazily to prevent crashing on missing keys
let stripeClient: Stripe | null = null;
function getStripe(): Stripe | null {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (key && key !== "MY_STRIPE_SECRET_KEY") {
      stripeClient = new Stripe(key, { apiVersion: "2023-10-16" as any });
    }
  }
  return stripeClient;
}

export interface UsageCounter {
  messagesCount: number;
  tokensCount: number;
  fileCount: number;
  visionCount: number;
  voiceMsEstimate: number;
  resetAt: string;
}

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

export const PLAN_LIMITS = {
  Free: {
    messagesPerDay: 15,
    tokensPerDay: 30000,
    fileUploadSizeMaxMB: 5,
    visionRequestsPerDay: 3,
    voiceMsPerDay: 60000, // 1 minute
  },
  Pro: {
    messagesPerDay: 200,
    tokensPerDay: 1000000,
    fileUploadSizeMaxMB: 100,
    visionRequestsPerDay: 50,
    voiceMsPerDay: 600000, // 10 minutes
  },
  Enterprise: {
    messagesPerDay: 99999, // Unbounded virtually
    tokensPerDay: 99999999,
    fileUploadSizeMaxMB: 1000, // 1GB
    visionRequestsPerDay: 99999,
    voiceMsPerDay: 99999999,
  }
};

export class BillingService {
  /**
   * Safe retrieval of user subscription state. If Firebase-admin is un-initialized or missing, 
   * falls back to mock storage or standard default values.
   */
  public static async getUserSubscription(userId: string): Promise<UserSubscription> {
    try {
      const db = getFirestore();
      const docRef = db.collection("subscriptions").doc(userId);
      const snapshot = await docRef.get();
      
      if (snapshot.exists) {
        return snapshot.data() as UserSubscription;
      }
    } catch {
      // Graceful local test fallback
    }

    // Default structure for free user
    return {
      userId,
      planId: "Free",
      status: "active",
      billingPeriod: "monthly",
      currentPeriodStart: new Date().toISOString(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    };
  }

  /**
   * Real-time increment and quota limit check against Firestore logs.
   * Return allowance decision and current usage counters.
   */
  public static async verifyAndTrackUsage(
    userId: string, 
    metric: keyof typeof PLAN_LIMITS.Free, 
    incrementBy: number = 1
  ): Promise<{ allowed: boolean; limits: typeof PLAN_LIMITS.Free; current: UsageCounter }> {
    const sub = await this.getUserSubscription(userId);
    const limits = PLAN_LIMITS[sub.planId] || PLAN_LIMITS.Free;
    
    let db: any = null;
    let currentUsage: UsageCounter = {
      messagesCount: 0,
      tokensCount: 0,
      fileCount: 0,
      visionCount: 0,
      voiceMsEstimate: 0,
      resetAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString()
    };

    try {
      db = getFirestore();
      const usageRef = db.collection("usage_logs").doc(`${userId}_${new Date().toISOString().split("T")[0]}`);
      const snapshot = await usageRef.get();

      if (snapshot.exists) {
        currentUsage = snapshot.data() as UsageCounter;
      } else {
        // Create new daily structure
        await usageRef.set(currentUsage);
      }
    } catch {
      // Local fallback without live firestore-admin initialization
    }

    // Map metrics mapping
    let currentVal = 0;
    let allowedMax = 0;

    switch (metric) {
      case "messagesPerDay":
        currentVal = currentUsage.messagesCount;
        allowedMax = limits.messagesPerDay;
        break;
      case "tokensPerDay":
        currentVal = currentUsage.tokensCount;
        allowedMax = limits.tokensPerDay;
        break;
      case "fileUploadSizeMaxMB":
        currentVal = currentUsage.fileCount; // Represent file operations in number
        allowedMax = limits.fileUploadSizeMaxMB;
        break;
      case "visionRequestsPerDay":
        currentVal = currentUsage.visionCount;
        allowedMax = limits.visionRequestsPerDay;
        break;
      case "voiceMsPerDay":
        currentVal = currentUsage.voiceMsEstimate;
        allowedMax = limits.voiceMsPerDay;
        break;
    }

    const isAllowed = (currentVal + incrementBy) <= allowedMax;

    if (isAllowed && db) {
      try {
        const usageRef = db.collection("usage_logs").doc(`${userId}_${new Date().toISOString().split("T")[0]}`);
        const fieldMap: Record<string, string> = {
          messagesPerDay: "messagesCount",
          tokensPerDay: "tokensCount",
          fileUploadSizeMaxMB: "fileCount",
          visionRequestsPerDay: "visionCount",
          voiceMsPerDay: "voiceMsEstimate",
        };
        const updateField = fieldMap[metric];
        if (updateField) {
          await usageRef.update({
            [updateField]: FieldValue.increment(incrementBy)
          });
          (currentUsage as any)[updateField] += incrementBy;
        }
      } catch (err) {
        console.warn("Usage counter logging bypassed / local-only context:", err);
      }
    }

    return {
      allowed: isAllowed,
      limits,
      current: currentUsage
    };
  }

  /**
   * Generates a billing portal link or creates a session mock
   */
  public static async createCheckoutSession(
    userId: string, 
    planId: "Pro" | "Enterprise", 
    billingPeriod: "monthly" | "yearly",
    successUrl: string,
    cancelUrl: string
  ): Promise<{ checkoutUrl: string; isMock: boolean }> {
    const stripe = getStripe();
    if (!stripe) {
      // Sandbox mode mock loop integration
      const isMockUrl = `${successUrl}?mock_session_id=sub_checkout_${Date.now()}&plan=${planId}&period=${billingPeriod}`;
      return { checkoutUrl: isMockUrl, isMock: true };
    }

    // Dynamic Stripe prices config
    const pricesMap = {
      Pro: {
        monthly: "price_pro_monthly_id_placeholder",
        yearly: "price_pro_yearly_id_placeholder",
      },
      Enterprise: {
        monthly: "price_enterprise_monthly_id_placeholder",
        yearly: "price_enterprise_yearly_id_placeholder",
      }
    };

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price: pricesMap[planId][billingPeriod],
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: userId,
    });

    return { checkoutUrl: session.url || "", isMock: false };
  }

  /**
   * Handle Stripe webhook events directly on resource servers
   */
  public static async handleStripeWebhook(payload: string, sig: string, webhookSecret: string): Promise<boolean> {
    const stripe = getStripe();
    if (!stripe) return false;

    try {
      const event = stripe.webhooks.constructEvent(payload, sig, webhookSecret);
      const db = getFirestore();

      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.client_reference_id;
        const subscriptionId = session.subscription as string;

        if (userId && subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          await db.collection("subscriptions").doc(userId).set({
            userId,
            planId: "Pro", // map price to correct plan
            status: "active",
            stripeSubscriptionId: subscriptionId,
            stripeCustomerId: session.customer as string,
            billingPeriod: "monthly",
            currentPeriodStart: new Date((subscription as any).current_period_start * 1000).toISOString(),
            currentPeriodEnd: new Date((subscription as any).current_period_end * 1000).toISOString(),
          } as UserSubscription);

          // Update main user record
          await db.collection("users").doc(userId).update({ tier: "Pro" });
        }
      }

      return true;
    } catch {
      return false;
    }
  }
}
