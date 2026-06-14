/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { geminiService } from "./geminiService.js";

export class VisionService {
  /**
   * Performs vision interpretation and OCR extraction using the Gemini models.
   */
  public async analyzeImage(
    base64Data: string,
    mimeType: string,
    prompt: string = "Describe this image in detail and extract any readable text or visual data structures.",
    mode: "fast" | "deep" | "code" = "fast"
  ): Promise<string> {
    try {
      const client = geminiService.getClient();
      
      // Clean up base64 prefix
      const cleanBase64 = base64Data.replace(/^data:[^;]+;base64,/, "");

      const imagePart = {
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: cleanBase64,
        },
      };

      const textPart = {
        text: prompt,
      };

      // Select model:
      // gemini-3.1-pro-preview is perfect for heavy diagramming & code structure translation
      // gemini-3.5-flash is ideal for fast OCR and basic description
      const model = mode === "deep" || mode === "code" 
        ? "gemini-3.1-pro-preview" 
        : "gemini-3.5-flash";

      const systemInstruction = 
        "You are TOTAL's High-Precision Vision AI Node.\n" +
        "Extract OCR data, analyze visual interfaces, interpret flowcharts or schemas, " +
        "and return structured solutions in beautiful markdown formatting.";

      const response = await client.models.generateContent({
        model,
        contents: [imagePart, textPart],
        config: {
          systemInstruction,
          temperature: 0.4, // Lower temperature yields higher OCR accuracy
        }
      });

      return response.text || "[No analytical output derived from visual analysis]";
    } catch (err: any) {
      console.error("[VisionService] Critical image processing error:", err);
      throw new Error(`Vision pipeline failure: ${err.message || err}`);
    }
  }
}

export const visionService = new VisionService();
