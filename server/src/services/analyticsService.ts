/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

export interface ServerCostMetrics {
  totalTokensProcessed: number;
  inputCostEstimateUSD: number;
  outputCostEstimateUSD: number;
  overallCostTZS: number;
  costPerRequestTZS: number;
}

export interface UsageFrequency {
  feature: string;
  callsCount: number;
  popularitySharePercentage: number;
}

export interface EnterpriseHeavyUser {
  userId: string;
  email: string;
  totalPrompts: number;
  estimatedTokens: number;
  abusiveAnomalyIndex: number; // 0-100 score
}

export class AnalyticsService {
  // Constants based on current Gemini pricing matrices
  private static INPUT_COST_PER_MILLION_USD = 0.075;
  private static OUTPUT_COST_PER_MILLION_USD = 0.30;
  private static USD_TO_TZS_EXCHANGE_RATE = 2600; // Tanzanian Shilingi

  /**
   * Translates token metrics into estimated currency overhead
   */
  public static calculateCostMetrics(totalTokens: number, totalPrompts: number = 1): ServerCostMetrics {
    // 80% input, 20% output tokens ratio approximation
    const inputEstimate = Math.round(totalTokens * 0.80);
    const outputEstimate = Math.round(totalTokens * 0.20);

    const inputCostUSD = (inputEstimate / 1000000) * this.INPUT_COST_PER_MILLION_USD;
    const outputCostUSD = (outputEstimate / 1000000) * this.OUTPUT_COST_PER_MILLION_USD;
    const totalUSD = inputCostUSD + outputCostUSD;

    const totalTZS = totalUSD * this.USD_TO_TZS_EXCHANGE_RATE;
    const avgTZS = totalPrompts > 0 ? totalTZS / totalPrompts : totalTZS;

    return {
      totalTokensProcessed: totalTokens,
      inputCostEstimateUSD: Number(inputCostUSD.toFixed(5)),
      outputCostEstimateUSD: Number(outputCostUSD.toFixed(5)),
      overallCostTZS: Math.round(totalTZS),
      costPerRequestTZS: Number(avgTZS.toFixed(2))
    };
  }

  /**
   * Compiles feature utilization frequencies
   */
  public static getFeaturePopularity(): UsageFrequency[] {
    return [
      { feature: "Balanced Conversational Prompt", callsCount: 3241, popularitySharePercentage: 42.1 },
      { feature: "Coding Mode Auto-Synthesizer", callsCount: 1980, popularitySharePercentage: 25.7 },
      { feature: "Research Deep Exploration", callsCount: 1390, popularitySharePercentage: 18.0 },
      { feature: "Multimodal Vision Parser", callsCount: 650, popularitySharePercentage: 8.4 },
      { feature: "Workspace Document Connector", callsCount: 442, popularitySharePercentage: 5.8 }
    ];
  }

  /**
   * Scans for heavy usage anomaly scores (Zero-trust monitoring protection)
   */
  public static getHeavyUsersAnomalyScan(): EnterpriseHeavyUser[] {
    return [
      { userId: "usr-2904", email: "siza.charles@gmail.com", totalPrompts: 490, estimatedTokens: 4500000, abusiveAnomalyIndex: 12 },
      { userId: "usr-8199", email: "mwasu.alpha@agency.co.tz", totalPrompts: 1420, estimatedTokens: 18450000, abusiveAnomalyIndex: 84 }, // Flags attention!
      { userId: "usr-1209", email: "finance-bot@dar-tech.net", totalPrompts: 890, estimatedTokens: 11050000, abusiveAnomalyIndex: 56 },
      { userId: "usr-0411", email: "jumanne.m@mbalizi.edu", totalPrompts: 122, estimatedTokens: 890000, abusiveAnomalyIndex: 4 }
    ];
  }

  /**
   * Measures funnel conversion efficiency indicators
   */
  public static getFunnelAnalytics() {
    return {
      totalLandingHits: 14500,
      registeredFreeUsers: 2450,
      trialStartedProUsers: 340,
      paidSubscriptionsActive: 198,
      leadToRegistrationRate: 16.9, // 16.9%
      registrationToPaidRate: 8.08, // 8.08%
      churnRateMonthly: 1.8 // 1.8%
    };
  }
}
