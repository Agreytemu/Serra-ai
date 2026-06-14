/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Award, Check, Zap } from "lucide-react-native";

export default function SubscriptionScreen() {
  const [activeTier, setActiveTier] = useState("Free");

  const plans = [
    { name: "Free Sandbox", price: "$0", features: ["15 Msg/day", "30k context", "5MB Files limit"] },
    { name: "Pro Catalyst", price: "$20", features: ["200 Msg/day", "1M contextTokens", "100MB premium uploads", "7-Day Free trial"], active: true },
    { name: "Enterprise Elite", price: "$150", features: ["Unlimited messages", "Unbounded token context", "1GB maximum uploads"] }
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>CHOOSE MONETIZED PASS TIER</Text>

      {plans.map((p) => {
        const isCurrent = activeTier === p.name.split(" ")[0];

        return (
          <View 
            key={p.name} 
            style={[
              styles.planCard,
              isCurrent && styles.activePlanBorder,
              p.active && styles.recommendedBg
            ]}
          >
            <View style={styles.rowDetails}>
              <View>
                <Text style={styles.planName}>{p.name}</Text>
                <Text style={styles.price}>{p.price}/mo</Text>
              </View>
              <Award color={p.active ? "#a855f7" : "#00f0ff"} size={22} />
            </View>

            <View style={styles.featuresList}>
              {p.features.map((f, i) => (
                <View key={i} style={styles.featureRow}>
                  <Check color="#00f0ff" size={12} />
                  <Text style={styles.featureText}>{f}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity 
              onClick={() => setActiveTier(p.name.split(" ")[0])}
              style={[
                styles.ctaButton,
                isCurrent && styles.ctaActive
              ]}
              title="Activate pricing tier node"
            >
              <Text style={styles.ctaText}>
                {isCurrent ? "ACTIVE PLAN" : "UPGRADE"}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d0e15"
  },
  content: {
    padding: 16
  },
  header: {
    color: "#626685",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 2,
    marginBottom: 16,
    textAlign: "center"
  },
  planCard: {
    backgroundColor: "#11121b",
    borderWidth: 1,
    borderColor: "#1c1e2d",
    borderRadius: 20,
    padding: 16,
    marginBottom: 16
  },
  activePlanBorder: {
    borderColor: "#00f0ff"
  },
  recommendedBg: {
    backgroundColor: "rgba(168, 85, 247, 0.04)",
    borderColor: "#a855f7"
  },
  rowDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  planName: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "bold"
  },
  price: {
    color: "#00f0ff",
    fontSize: 16,
    fontWeight: "900",
    marginTop: 4
  },
  featuresList: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#1c1e2d",
    paddingTop: 10
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginVertical: 4
  },
  featureText: {
    color: "#626685",
    fontSize: 11
  },
  ctaButton: {
    backgroundColor: "#0d0e15",
    borderWidth: 1,
    borderColor: "#1c1e2d",
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 14
  },
  ctaActive: {
    backgroundColor: "#00f0ff",
    borderColor: "#00f0ff"
  },
  ctaText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1
  }
});
