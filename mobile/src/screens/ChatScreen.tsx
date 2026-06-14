/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  View, Text, TextInput, TouchableOpacity, ScrollView, 
  StyleSheet, SafeAreaView, ActivityIndicator, KeyboardAvoidingView, Platform 
} from "react-native";
import { Send, Mic, FilePlus, Sparkles } from "lucide-react-native";
import { MobileApiService, MobileMessage } from "../services/apiService";

const AI_MODES = ["Fast", "Balanced", "Research", "Coding", "Business", "Learning"];

export default function ChatScreen() {
  const [messages, setMessages] = useState<MobileMessage[]>([
    {
      id: "1",
      role: "system",
      content: "Welcome to Serra Mobile Node. Ready for multi-tenant cognitive commands."
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [activeMode, setActiveMode] = useState("Balanced");
  const [loading, setLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMsg: MobileMessage = {
      id: String(Date.now()),
      role: "user",
      content: inputText
    };

    setMessages((curr) => [...curr, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const allMessages = [...messages, userMsg];
      const result = await MobileApiService.submitPrompt(allMessages, activeMode);
      
      setMessages((curr) => [
        ...curr,
        {
          id: String(Date.now() + 1),
          role: "model",
          content: result
        }
      ]);
    } catch (err: any) {
      setMessages((curr) => [
        ...curr,
        {
          id: String(Date.now() + 2),
          role: "model",
          content: `Error connecting to Serra Node: ${err.message}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const simulateSpeechToText = () => {
    setInputText("Analyze active market trends from the business mode catalog");
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Cognitive AI Modes Selector Row */}
      <View style={styles.modeSelectorCard}>
        <Text style={styles.modeHeader}>ACTIVE COGNITIVE MODE</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollModes}>
          {AI_MODES.map((mode) => (
            <TouchableOpacity 
              key={mode}
              onClick={() => setActiveMode(mode)}
              style={[
                styles.modeButton,
                activeMode === mode && styles.modeButtonActive
              ]}
            >
              <Text style={[
                styles.modeText,
                activeMode === mode && styles.modeTextActive
              ]}>
                {mode}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* 2. Conversational Message Bubbles Thread Feed */}
      <ScrollView contentContainerStyle={styles.bubblesFeed} style={styles.scroller}>
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          const isSys = msg.role === "system";

          return (
            <View 
              key={msg.id}
              style={[
                styles.bubbleWrapper,
                isUser ? styles.userBubbleAlign : styles.aiBubbleAlign
              ]}
            >
              <View style={[
                styles.msgBubble,
                isUser ? styles.userBubble : isSys ? styles.sysBubble : styles.aiBubble
              ]}>
                <Text style={styles.bubbleText}>{msg.content}</Text>
              </View>
            </View>
          );
        })}
        {loading && (
          <View style={styles.loadingWrapper}>
            <ActivityIndicator size="small" color="#00f0ff" />
            <Text style={styles.loadingText}>Synthesizing reply state...</Text>
          </View>
        )}
      </ScrollView>

      {/* 3. Terminal Prompt Composers Panel */}
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View style={styles.composerWrapper}>
          <TouchableOpacity style={styles.iconButton} title="Select files to analyze">
            <FilePlus color="#626685" size={20} />
          </TouchableOpacity>

          <TextInput 
            style={styles.input}
            placeholder="Address system prompt..."
            placeholderTextColor="#626685"
            value={inputText}
            onChangeText={setInputText}
          />

          <TouchableOpacity style={styles.iconButton} onClick={simulateSpeechToText} title="Tap to record speech to text">
            <Mic color="#00f0ff" size={20} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.sendButton} onClick={handleSendMessage} title="Send package">
            <Send color="#0d0e15" size={18} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d0e15",
  },
  modeSelectorCard: {
    borderBottomWidth: 1,
    borderBottomColor: "#1c1e2d",
    paddingVertical: 10,
    backgroundColor: "#11121b",
  },
  modeHeader: {
    color: "#626685",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginLeft: 15,
    marginBottom: 6,
  },
  scrollModes: {
    paddingHorizontal: 12,
  },
  modeButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1c1e2d",
    marginHorizontal: 3,
    backgroundColor: "#0d0e15",
  },
  modeButtonActive: {
    borderColor: "#00f0ff",
    backgroundColor: "rgba(0, 240, 255, 0.08)",
  },
  modeText: {
    color: "#626685",
    fontSize: 10,
    fontWeight: "bold",
  },
  modeTextActive: {
    color: "#00f0ff",
  },
  scroller: {
    flex: 1,
  },
  bubblesFeed: {
    padding: 15,
  },
  bubbleWrapper: {
    width: "100%",
    marginVertical: 4,
    flexDirection: "row",
  },
  userBubbleAlign: {
    justifyContent: "flex-end",
  },
  aiBubbleAlign: {
    justifyContent: "flex-start",
  },
  msgBubble: {
    maxWidth: "85%",
    padding: 12,
    borderRadius: 15,
  },
  userBubble: {
    backgroundColor: "#00f0ff",
    borderBottomRightRadius: 2,
  },
  aiBubble: {
    backgroundColor: "#1c1e2d",
    borderBottomLeftRadius: 2,
  },
  sysBubble: {
    backgroundColor: "#11121b",
    borderWidth: 1,
    borderColor: "rgba(0, 240, 255, 0.2)",
    alignSelf: "center",
    width: "100%",
  },
  bubbleText: {
    fontSize: 12.5,
    lineHeight: 18,
    color: "#ffffff",
  },
  loadingWrapper: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#1c1e2d",
    padding: 10,
    borderRadius: 12,
    marginTop: 8,
    gap: 8,
  },
  loadingText: {
    color: "#626685",
    fontSize: 11,
  },
  composerWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#11121b",
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#1c1e2d",
  },
  input: {
    flex: 1,
    height: 40,
    color: "#ffffff",
    backgroundColor: "#0d0e15",
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 12,
    borderWidth: 1,
    borderColor: "#1c1e2d",
    marginHorizontal: 8,
  },
  iconButton: {
    padding: 8,
  },
  sendButton: {
    backgroundColor: "#00f0ff",
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  }
});
