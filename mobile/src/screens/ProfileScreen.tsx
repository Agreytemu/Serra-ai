/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { User, Shield, Key, History } from "lucide-react-native";

export default function ProfileScreen() {
  const profile = {
    name: "MOBILE AGENT",
    email: "sandbox@serra-ai.org",
    tier: "Pro Catalyst",
    joined: "June 2026",
    prompts: 42
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatarCircle}>
        <User color="#0d0e15" size={40} />
      </View>

      <Text style={styles.name}>{profile.name}</Text>
      <Text style={styles.email}>{profile.email}</Text>

      <View style={styles.statsCard}>
        <View style={styles.statCell}>
          <Shield color="#a855f7" size={18} />
          <Text style={styles.label}>ENTITLEMENT</Text>
          <Text style={styles.val}>{profile.tier}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.statCell}>
          <History color="#00f0ff" size={18} />
          <Text style={styles.label}>PROMPTS SENT</Text>
          <Text style={styles.val}>{profile.prompts}</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.actionRow} title="Manage Account credentials">
        <Key color="#626685" size={16} />
        <Text style={styles.actionText}>Access API Credential Keys</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d0e15",
    alignItems: "center",
    paddingTop: 40
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#00f0ff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16
  },
  name: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold"
  },
  email: {
    color: "#626685",
    fontSize: 11,
    marginTop: 4
  },
  statsCard: {
    backgroundColor: "#11121b",
    borderWidth: 1,
    borderColor: "#1c1e2d",
    marginTop: 30,
    width: "90%",
    borderRadius: 20,
    flexDirection: "row",
    padding: 16
  },
  statCell: {
    flex: 1,
    alignItems: "center",
    gap: 4
  },
  label: {
    color: "#626685",
    fontSize: 8,
    fontWeight: "bold",
    letterSpacing: 1
  },
  val: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "900"
  },
  divider: {
    width: 1,
    backgroundColor: "#1c1e2d",
    height: "100%"
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#1c1e2d",
    width: "90%",
    borderRadius: 12,
    padding: 14,
    marginTop: 20
  },
  actionText: {
    color: "#ffffff",
    fontSize: 12
  }
});
