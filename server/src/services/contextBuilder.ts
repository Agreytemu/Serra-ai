/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../../../src/lib/firebase.js";
import { Message } from "../../../src/types/message.js";

export class ContextBuilder {
  /**
   * Fetches the latest N messages from a specific chat collection in Firestore,
   * sorts them chronologically, and budgets/trims them to fit the context window.
   */
  public async buildContext(
    userId: string,
    chatId: string,
    maxMessages: number = 30
  ): Promise<any[]> {
    const messagesPath = `users/${userId}/chats/${chatId}/messages`;
    const collRef = collection(db, "users", userId, "chats", chatId, "messages");
    
    // Query last maxMessages ordered by timestamp descending, then we reverse chronologically
    const q = query(collRef, orderBy("timestamp", "desc"), limit(maxMessages));
    const snap = await getDocs(q);
    
    const messages = snap.docs.map((doc) => doc.data() as Message);
    // Reverse to chronological order (oldest first)
    messages.reverse();

    return this.formatMessagesForGemini(messages);
  }

  /**
   * Trims text block to avoid exceeding limits
   */
  public trimContent(content: string, maxChars: number = 10000): string {
    if (content.length <= maxChars) return content;
    return content.slice(0, maxChars) + "\n... [truncated due to length]";
  }

  /**
   * Formats database message objects into the structure expected by @google/genai SDK.
   */
  private formatMessagesForGemini(messages: Message[]): any[] {
    return messages.map((m) => {
      // Normalize role. SDK expects "user" or "model" (not assistant)
      const role = m.role === "assistant" || m.role === "model" ? "model" : "user";
      
      const parts: any[] = [];
      parts.push({ text: this.trimContent(m.content || "") });

      // Build file components if present
      if (m.attachedFiles && Array.isArray(m.attachedFiles)) {
        m.attachedFiles.forEach((file: any) => {
          if (file.base64Data) {
            try {
              const matches = file.base64Data.match(/^data:([^;]+);base64,(.+)$/);
              const mimeType = matches ? matches[1] : (file.type || "image/jpeg");
              const base64Content = matches ? matches[2] : file.base64Data;

              parts.push({
                inlineData: {
                  mimeType,
                  data: base64Content,
                },
              });
            } catch (err) {
              console.error(`[ContextBuilder] Error parsing attached file base64 stream:`, err);
            }
          }
        });
      }

      return {
        role,
        parts,
      };
    });
  }
}

export const contextBuilder = new ContextBuilder();
