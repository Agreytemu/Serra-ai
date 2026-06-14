/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type OperationalModeType = 
  | "fast" 
  | "balanced" 
  | "deep" 
  | "code" 
  | "business" 
  | "learning";

export interface ModeParameters {
  modelName: string;
  temperature: number;
  thinkingLevel?: "LOW" | "HIGH" | "MINIMAL";
  systemInstructionAddendum: string;
}

export class ModesEngine {
  private modesMap: Record<OperationalModeType, ModeParameters> = {
    fast: {
      modelName: "gemini-3.5-flash",
      temperature: 0.2,
      systemInstructionAddendum: 
        `\n\n[MODE: PIPELINE FAST TRANSMISSION ACTIVE]\n` +
        `- Focus on rendering answers instantly with minimal lag.\n` +
        `- Keep explanations concise, dense, bulleted, and immediately actionable.\n` +
        `- Skip introductory pleasantries and wrap mathematical formulations directly.`,
    },
    balanced: {
      modelName: "gemini-3.5-flash",
      temperature: 0.7,
      systemInstructionAddendum: 
        `\n\n[MODE: BALANCED GENERAL INTELLIGENCE ACTIVE]\n` +
        `- Provide clear visual hierarchy, well-proportioned negative space in Markdown, and structured arguments.\n` +
        `- Balance structural details with fast comprehension. Default choice.`,
    },
    deep: {
      modelName: "gemini-3.1-pro-preview",
      temperature: 0.4,
      systemInstructionAddendum: 
        `\n\n[MODE: COGNITIVE DEEP REASONING ACTIVE]\n` +
        `- Outline your hypothesis and logical steps clearly prior to providing answers.\n` +
        `- Investigate edge cases, failure states, potential trade-offs, and downstream cascading effects.\n` +
        `- Provide maximum academic, rigorous, and completely unpacked detailed analyses.`,
    },
    code: {
      modelName: "gemini-3.1-pro-preview",
      temperature: 0.3,
      systemInstructionAddendum: 
        `\n\n[MODE: KERNEL CODE ARCHITECT ACTIVE]\n` +
        `- Focus on strict type safety, modular structures, and minimal dependencies.\n` +
        `- Always produce ready-for-compiler code blocks. Never write half-finished placeholders.\n` +
        `- Include performance profiles, memory usage notes, and exact alignment schemas.`,
    },
    business: {
      modelName: "gemini-3.1-pro-preview",
      temperature: 0.6,
      systemInstructionAddendum: 
        `\n\n[MODE: CORPORATE PRIORITIES & ANALYTICS ACTIVE]\n` +
        `- Structure all evaluations in cost-reduction, profitability, scaling bottlenecks, and operational safety metrics.\n` +
        `- Highlight strategic action items, resource-budgeting risks, and timeline projections.\n` +
        `- Use clear tabular matrices and executive summaries.`,
    },
    learning: {
      modelName: "gemini-3.5-flash",
      temperature: 0.8,
      systemInstructionAddendum: 
        `\n\n[MODE: SOCRATIC TUTOR INSTRUCTION IN ACTIVE TRANSMISSION]\n` +
        `- Use incremental learning steps instead of simple direct answer dumps.\n` +
        `- Ask guiding socratic questions to stimulate independent problem-solving skills.\n` +
        `- Offer simple real-world physical analogies, historical frameworks, and clear conceptual visual charts.`,
    }
  };

  /**
   * Resolves full mode configurations by type.
   */
  public getModeConfig(mode: string): ModeParameters {
    const resolvedType = (this.modesMap[mode as OperationalModeType] ? mode : "balanced") as OperationalModeType;
    return this.modesMap[resolvedType];
  }

  /**
   * Automatically attempts to select the ideal mode based on query content clues.
   */
  public autoDetectMode(prompt: string): OperationalModeType {
    const text = prompt.toLowerCase();
    
    if (text.includes("fast") || text.includes("speed") || text.includes("quick") || text.includes("short")) {
      return "fast";
    }
    if (text.includes("code") || text.includes("type") || text.includes("function") || text.includes("bug") || text.includes("compile")) {
      return "code";
    }
    if (text.includes("reason") || text.includes("analyze") || text.includes("why") || text.includes("proof") || text.includes("derivation")) {
      return "deep";
    }
    if (text.includes("revenue") || text.includes("roi") || text.includes("market") || text.includes("business") || text.includes("cost")) {
      return "business";
    }
    if (text.includes("teach") || text.includes("explain step") || text.includes("learn") || text.includes("tutorial") || text.includes("school")) {
      return "learning";
    }

    return "balanced";
  }
}

export const modesEngine = new ModesEngine();
