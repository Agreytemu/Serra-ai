/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class FileParser {
  /**
   * Helper that checks if a file is plain text based, code, or structured.
   */
  public isPlainTextFile(mimeType: string, filename: string): boolean {
    const textExtensionRegex = /\.(txt|md|csv|json|js|jsx|ts|tsx|py|html|css|yaml|yml|sh|mdx)$/i;
    return (
      mimeType.startsWith("text/") ||
      mimeType === "application/json" ||
      mimeType === "application/javascript" ||
      textExtensionRegex.test(filename)
    );
  }

  /**
   * Safe text extractor that processes base64 data and returns unicode text content.
   */
  public extractTextFromBase64(base64Data: string, mimeType: string, filename: string): string {
    try {
      // Decode the raw base64 stream
      const cleanBase64 = base64Data.replace(/^data:[^;]+;base64,/, "");
      const buffer = Buffer.from(cleanBase64, "base64");
      
      if (this.isPlainTextFile(mimeType, filename)) {
        return buffer.toString("utf-8");
      }

      // If it looks like a DOCX or PDF, we can attempt to extract printable ASCII string chunks 
      // as a lightweight resilient fallback (to dodge native OS binary dependencies on Docker/Alpine)
      if (mimeType.includes("pdf") || filename.endsWith(".pdf")) {
        const rawString = buffer.toString("utf-8");
        // Lightweight PDF text extraction fallback using Stream match patterns
        const pdfTextMatches = rawString.match(/\/URI\([^)]+\)|\(([^)]+)\)\s*Tj/g);
        if (pdfTextMatches && pdfTextMatches.length > 0) {
          const extracted = pdfTextMatches
            .map((match) => {
              const innerText = match.match(/\(([^)]+)\)\s*Tj/);
              return innerText ? innerText[1] : "";
            })
            .filter((t) => t.length > 2)
            .join(" ");
          if (extracted.trim().length > 10) return extracted;
        }
        
        // Secondary fallback: Scrape all clear printable bytes
        return this.cleanBinaryNoise(buffer.toString("ascii"));
      }

      // Default fallback
      return `[Binary File: ${filename} (${mimeType}) - ${buffer.length} bytes] - Raw content analysis delegated directly to Multimodal Vision/Gemini models.`;
    } catch (err: any) {
      console.error(`[FileParser] Failed to extract text from file: ${filename}`, err);
      return `[Error extracting text content: ${err.message || err}]`;
    }
  }

  /**
   * Prunes raw binary streams down to pure printable strings for model token safety.
   */
  private cleanBinaryNoise(raw: string): string {
    return raw
      .replace(/[^\x20-\x7E\x0A\x0D]/g, " ") // Filter non-printable ASCII
      .replace(/\s+/g, " ")
      .slice(0, 15000); // Strict characters budgeting safety guard
  }
}

export const fileParser = new FileParser();
