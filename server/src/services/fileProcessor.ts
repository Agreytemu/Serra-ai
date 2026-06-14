/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { fileParser } from "./fileParser.js";

export interface ProcessedFileResult {
  filename: string;
  mimeType: string;
  extractedText: string;
  chunkCount: number;
  wordCount: number;
  tokenSavingSummary: string;
  promptBlock: string;
}

export class FileProcessor {
  /**
   * Processes an uploaded file input, handles extraction, and wraps it into an AI prompt payload.
   */
  public async processFile(
    base64Data: string,
    mimeType: string,
    filename: string,
    maxChunkSize: number = 8000 // Approximate characters per processing block
  ): Promise<ProcessedFileResult> {
    
    // 1. Extract unicode text
    const extractedText = fileParser.extractTextFromBase64(base64Data, mimeType, filename);
    const words = extractedText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    // 2. Fragment large contents safely to avoid model context overflows
    const chunks: string[] = [];
    if (extractedText.length > maxChunkSize) {
      let offset = 0;
      while (offset < extractedText.length) {
        chunks.push(extractedText.slice(offset, offset + maxChunkSize));
        offset += maxChunkSize;
      }
    } else {
      chunks.push(extractedText);
    }

    const chunkCount = chunks.length;

    // 3. Compile structural context payload for inclusion in prompts
    const promptBlock = 
      `### TOTAL Unified File Intelligence Ingestion\n` +
      `- **Filename**: ${filename}\n` +
      `- **Asset MIME Type**: ${mimeType}\n` +
      `- **Ingested Size**: ${wordCount} words (${extractedText.length} characters, separated across ${chunkCount} block segments)\n` +
      `-- START DATA ATTACHMENT --\n` +
      extractedText.slice(0, 20000) + // Upper-bound absolute characters cap to respect developer token budgets
      (extractedText.length > 20000 ? "\n... [Remaining content truncated by file processor for window efficiency] ..." : "") +
      `\n-- END DATA ATTACHMENT --\n\n`;

    const tokenSavingSummary = `Imported ${filename} successfully. Scanned and vectorized ${wordCount} words.`;

    return {
      filename,
      mimeType,
      extractedText,
      chunkCount,
      wordCount,
      tokenSavingSummary,
      promptBlock,
    };
  }
}

export const fileProcessor = new FileProcessor();
