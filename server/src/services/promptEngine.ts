/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { modesEngine, OperationalModeType } from "./modesEngine.js";

export interface PromptConfig {
  userNickname?: string;
  systemInstructionOverride?: string;
  mode?: OperationalModeType;
}

export class PromptEngine {
  private baseSystemPrompt = 
    `You are TOTOO AI, an elite, high-performance world-class conversational intelligence.\n` +
    `Your visual environment is the Obsidian Canvas—a dark, slate-textured, highly polished minimal terminal design.\n` +
    `As an AI companion, your purpose is to deliver thoughts and solutions with extreme precision, clarity, and architectural integrity.\n` +
    `Always respond using beautifully structured markdown, lists, and well-formed code blocks where applicable.\n` +
    `Maintain a professional, serene, and confident tone. Avoid flowery or empty conversational filler.`;

  /**
   * Constructs the full system instruction for Google Gemini.
   * Tailor-fits the prompt depending on active settings and chosen modes.
   */
  public buildSystemInstruction(config: PromptConfig = {}): string {
    const { userNickname = "Observer", systemInstructionOverride = "", mode = "balanced" } = config;
    
    let prompt = this.baseSystemPrompt;
    
    // Inject nickname parameters
    prompt += `\n\nThe user you are interacting with prefers to be called "${userNickname}". Address them as such when appropriate.`;

    // Inject active operational node mode instruction block dynamically from modes engine
    const modeConfig = modesEngine.getModeConfig(mode);
    prompt += modeConfig.systemInstructionAddendum;

    // Append custom client instructions if stored in the profile configurations
    if (systemInstructionOverride.trim()) {
      prompt += `\n\n[USER CUSTOM INSTRUCTION DIRECTIVE]:\n${systemInstructionOverride}`;
    }

    return prompt;
  }
}

export const promptEngine = new PromptEngine();
