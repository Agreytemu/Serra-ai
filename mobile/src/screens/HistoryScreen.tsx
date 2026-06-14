/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { MessageSquare, Calendar, ChevronRight } from "lucide-react-native";

export default function HistoryScreen() {
  const mockNodes = [
    { id: "node-1", title: "Analyze quarterly budget sheet", date: "June 12, 2026", duration: "12m" },
    { id: "node-2", title: "Market synthesis on generative voice AI", date: "June 10, 2026", duration: "4m" },
    { id: "node-3", title: "Code block debugging react native navigators", date: "June 08, 2026", duration: "25m" }
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.subtitle}>PAST COGNITIVE SESSIONS</Text>

      {mockNodes.map((node) => (
        <TouchableOpacity key={node.id} style={styles.rowCard} title="Open dynamic node info">
          <View style={styles.leftRow}>
            <View style={styles.iconBox}>
              <MessageSquare color="#00f0ff" size={16} />
            </View>
            <View>
              <Text style={styles.rowTitle}>{node.title}</Text>
              <View style={styles.metaRow}>
                <Calendar color="#626685" size={11} />
                <Text style={styles.metaText}>{node.date} • {node.duration}</Text>
              </View>
            </View>
          </View>
          <ChevronRight color="#626685" size={16} />
        </TouchableOpacity>
      ))}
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
  subtitle: {
    color: "#626685",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 2,
    marginBottom: 16
  },
  rowCard: {
    backgroundColor: "#11121b",
    borderWidth: 1,
    borderColor: "#1c1e2d",
    padding: 14,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10
  },
  leftRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#0d0e15",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12
  },
  rowTitle: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold"
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 4
  },
  metaText: {
    color: "#626685",
    fontSize: 10
  }
});
