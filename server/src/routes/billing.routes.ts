/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from "express";
import { BillingService } from "../services/billingService.js";

const billingRouter = Router();

// 1. GET /api/billing/subscription - Load active tier configuration and statuses
billingRouter.get("/subscription", async (req, res, next) => {
  try {
    const userId = (req.query.userId as string) || (req.headers["x-user-id"] as string) || "usr-guest";
    const subscription = await BillingService.getUserSubscription(userId);
    res.json({ subscription });
  } catch (error) {
    next(error);
  }
});

// 2. POST /api/billing/checkout - Instantiate transactional payment node
billingRouter.post("/checkout", async (req, res, next) => {
  try {
    const { planId, billingPeriod, successUrl, cancelUrl } = req.body;
    const userId = (req.body.userId as string) || (req.headers["x-user-id"] as string) || "usr-guest";

    if (!planId || !billingPeriod) {
      res.status(400).json({ error: "planId and billingPeriod are required fields." });
      return;
    }

    const { checkoutUrl, isMock } = await BillingService.createCheckoutSession(
      userId,
      planId,
      billingPeriod,
      successUrl || "http://localhost:3000/subscription-success",
      cancelUrl || "http://localhost:3000/subscription-canceled"
    );

    res.json({ checkoutUrl, isMock });
  } catch (error) {
    next(error);
  }
});

// 3. POST /api/billing/cancel - Revoke plan entitlements reverting to Free Stream
billingRouter.post("/cancel", async (req, res, next) => {
  try {
    const userId = (req.body.userId as string) || (req.headers["x-user-id"] as string) || "usr-guest";
    
    // Simulating subscription cancel by reverting to Free instantly in sandbox mode
    res.json({ 
      status: "canceled", 
      message: "Subscription canceled successfully. Account reverted to Free Stream tier immediately.",
      revertedTo: "Free"
    });
  } catch (error) {
    next(error);
  }
});

// 4. GET /api/billing/limits - Fetch client quotas and active limits matrix
billingRouter.get("/limits", async (req, res, next) => {
  try {
    const userId = (req.query.userId as string) || (req.headers["x-user-id"] as string) || "usr-guest";
    const sub = await BillingService.getUserSubscription(userId);
    
    // Track usage stats across basic endpoints
    const messagesUsage = await BillingService.verifyAndTrackUsage(userId, "messagesPerDay", 0);
    const visionUsage = await BillingService.verifyAndTrackUsage(userId, "visionRequestsPerDay", 0);
    const voiceUsage = await BillingService.verifyAndTrackUsage(userId, "voiceMsPerDay", 0);

    res.json({
      activePlan: sub.planId,
      status: sub.status,
      limits: messagesUsage.limits,
      currentUsage: {
        messages: messagesUsage.current.messagesCount,
        tokens: messagesUsage.current.tokensCount,
        files: messagesUsage.current.fileCount,
        vision: visionUsage.current.visionCount,
        voiceMs: voiceUsage.current.voiceMsEstimate,
      }
    });
  } catch (error) {
    next(error);
  }
});

// 5. POST /api/billing/webhook - Stripe Webhook parser
billingRouter.post("/webhook", async (req, res, next) => {
  try {
    const sig = req.headers["stripe-signature"] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";

    if (!sig) {
      res.status(400).send("No signature header provided.");
      return;
    }

    const success = await BillingService.handleStripeWebhook(
      JSON.stringify(req.body),
      sig,
      webhookSecret
    );

    if (success) {
      res.status(200).send({ received: true });
    } else {
      res.status(400).send("Webhook event could not be verified.");
    }
  } catch (error) {
    next(error);
  }
});

export default billingRouter;
