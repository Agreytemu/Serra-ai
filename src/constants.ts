/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const CHAT_LIMITS = {
  FREE: {
    maxChats: 3,
    maxMessagesPerChat: 20,
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedFileTypes: ["image/png", "image/jpeg", "image/webp", "image/gif"],
  },
  PRO: {
    maxChats: 9999,
    maxMessagesPerChat: 9999,
    maxFileSize: 25 * 1024 * 1024, // 25MB
    allowedFileTypes: ["image/png", "image/jpeg", "image/webp", "image/gif", "text/plain", "application/json"],
  },
  ENTERPRISE: {
    maxChats: 9999,
    maxMessagesPerChat: 9999,
    maxFileSize: 100 * 1024 * 1024, // 100MB
    allowedFileTypes: ["image/png", "image/jpeg", "image/webp", "image/gif", "text/plain", "application/json", "application/pdf"],
  }
};

export const VOCAL_PRESETS = [
  { id: "Kore", label: "Kore (Symmetric)", description: "Balanced neural acoustic signature" },
  { id: "Zephyr", label: "Zephyr (Calm)", description: "Slower cadence with optimized focus depth" },
  { id: "Puck", label: "Puck (Energetic)", description: "High vitality cadence for quick scans" },
  { id: "Charon", label: "Charon (Soft)", description: "Gentle whispered feedback tones" }
] as const;

export const SUGGESTED_PROMPTS = [
  {
    title: "Optimize Layout",
    label: "Analyze design code",
    prompt: "Can you analyze this design dashboard code and suggest layout optimizations using Tailwind CSS grid mapping?"
  },
  {
    title: "Cognitive Memory",
    label: "Explain agent systems",
    prompt: "How does the cognitive memory saving system work in TOTOO? Show me its architecture."
  },
  {
    title: "Wired Streaming",
    label: "Explore SSE pipelines",
    prompt: "Write a high-performance SSE stream handler that reads events chunk by chunk on an Express server."
  },
  {
    title: "Vocal Synthesis",
    label: "Tinker with tts properties",
    prompt: "Vocalize a summary explaining the core differences between Kore and Zephyr acoustic profiles."
  }
];

export const SYSTEM_DEFAULTS = {
  temperature: 0.7,
  systemInstruction: "You are TOTOO AI, a world-class premium assistant in an obsidian visual workspace.",
  userNickname: "Observer",
  memoryEnabled: true
};
