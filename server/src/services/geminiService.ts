/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { modesEngine, OperationalModeType } from "./modesEngine.js";

export class GeminiService {
  private ai: GoogleGenAI | null = null;

  /**
   * Lazy initialization helper for GoogleGenAI client.
   * Prevents system crash if API keys are missing on system boot.
   */
  public getClient(): GoogleGenAI {
    if (this.ai) {
      return this.ai;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
      throw new Error("GEMINI_API_KEY is not configured in environment variables.");
    }

    this.ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    return this.ai;
  }

  /**
   * Checks if a valid GEMINI_API_KEY is available.
   */
  public hasApiKey(): boolean {
    const key = process.env.GEMINI_API_KEY;
    return !!(key && key !== "MY_GEMINI_API_KEY" && key.trim() !== "");
  }

  /**
   * Generates a streaming content response from Gemini models.
   */
  public async generateStream(
    contents: any[],
    systemInstruction: string,
    temperature?: number,
    mode: string = "balanced"
  ) {
    const ai = this.getClient();
    
    // Retrieve dynamic mode parameters matching current selected AI mode
    const modeConfig = modesEngine.getModeConfig(mode);
    const resolvedModelName = modeConfig.modelName;
    const resolvedTemperature = temperature !== undefined ? temperature : modeConfig.temperature;

    return ai.models.generateContentStream({
      model: resolvedModelName,
      contents,
      config: {
        systemInstruction,
        temperature: resolvedTemperature,
      },
    });
  }
}

export const geminiService = new GeminiService();
