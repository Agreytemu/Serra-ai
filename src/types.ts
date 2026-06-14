/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AttachedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  base64Data?: string;
}

export interface Message {
  id: string;
  role: "user" | "model" | "assistant";
  content: string;
  timestamp: string;
  attachedFiles?: AttachedFile[];
  isStreaming?: boolean;
}

export interface MemoryFact {
  id: string;
  text: string;
  category: string;
  timestamp: string;
}

export interface VoiceSettings {
  prebuiltVoiceName: "Kore" | "Zephyr" | "Puck" | "Charon" | "Fenrir";
  speakingSpeed: number; // e.g. 1.0
  volume: number; // e.g. 100
}

export interface AISettings {
  temperature: number; // 0.0 to 2.0
  systemInstruction: string;
  userNickname: string;
  voiceSettings: VoiceSettings;
  memoryEnabled: boolean;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  lastUpdatedAt: string;
  memoryFacts?: MemoryFact[];
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar: string; // Base64 or placeholder URL
  tier: "Free" | "Pro" | "Enterprise";
  joinedAt: string;
  promptsCount: number;
  tokensEstimated: number;
}
