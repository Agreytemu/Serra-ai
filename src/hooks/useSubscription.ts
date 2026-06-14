/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from "react";
import { 
  SubscriptionService, 
  UserSubscription, 
  BillingLimitsResponse 
} from "../services/subscriptionService";

export interface InvoiceMock {
  id: string;
  date: string;
  amount: string;
  status: "paid" | "unpaid";
  planName: string;
}

export function useSubscription(userId: string | null) {
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [billingLimits, setBillingLimits] = useState<BillingLimitsResponse | null>(null);
  const [invoices, setInvoices] = useState<InvoiceMock[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscriptionDetails = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const sub = await SubscriptionService.getSubscription(userId);
      const limits = await SubscriptionService.getBillingLimits(userId);
      setSubscription(sub);
      setBillingLimits(limits);

      // Generate realistic invoices for visual fidelity
      const mockInvoices: InvoiceMock[] = [];
      if (sub.planId !== "Free") {
        mockInvoices.push({
          id: "INV-2026-001",
          date: new Date(sub.currentPeriodStart).toLocaleDateString(),
          amount: sub.planId === "Pro" ? "$20.00" : "$150.00",
          status: "paid",
          planName: `${sub.planId} Active Node`
        });
      }
      setInvoices(mockInvoices);
    } catch (err: any) {
      setError(err?.message || "Failed to load monetization states");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchSubscriptionDetails();
  }, [fetchSubscriptionDetails]);

  const initiateCheckout = async (
    planId: "Pro" | "Enterprise",
    billingPeriod: "monthly" | "yearly"
  ) => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const successUrl = `${window.location.origin}/subscription-success?status=success&plan=${planId}&period=${billingPeriod}`;
      const cancelUrl = `${window.location.origin}/subscription-canceled?status=canceled`;
      
      const { checkoutUrl } = await SubscriptionService.createCheckoutSession(
        userId,
        planId,
        billingPeriod,
        successUrl,
        cancelUrl
      );

      // Redirect to the checkout portal (Stripe checkout url or sandbox mock checkout url)
      window.location.href = checkoutUrl;
    } catch (err: any) {
      setError(err?.message || "Payment routing session failed to instantiate");
      setLoading(false);
    }
  };

  const cancelActivePlan = async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const result = await SubscriptionService.cancelSubscription(userId);
      await fetchSubscriptionDetails();
      return result;
    } catch (err: any) {
      setError(err?.message || "Revocation request processing failed");
    } finally {
      setLoading(false);
    }
  };

  const downloadInvoiceMock = (invoiceId: string) => {
    // Elegant file trigger for client sandbox mock invoice downloads
    const matched = invoices.find(inv => inv.id === invoiceId);
    if (!matched) return;

    const canvas = document.createElement("a");
    const docData = `
========================================
             TOTOO AI SAAS INVOICE
========================================
Invoice Reference: ${matched.id}
Transaction Date:  ${matched.date}
Service Level:     ${matched.planName}
Amount Paid:       ${matched.amount}
Payment Gateway:   Stripe (Secured API Node)
Status:            ${matched.status.toUpperCase()}

Thank you for choosing Totoo AI as your cognitive co-pilot.
========================================
    `;
    const blob = new Blob([docData], { type: "text/plain" });
    canvas.href = URL.createObjectURL(blob);
    canvas.download = `TotooAI_${matched.id}.txt`;
    document.body.appendChild(canvas);
    canvas.click();
    document.body.removeChild(canvas);
  };

  return {
    subscription,
    billingLimits,
    invoices,
    loading,
    error,
    refreshSubscription: fetchSubscriptionDetails,
    initiateCheckout,
    cancelActivePlan,
    downloadInvoiceMock
  };
}
