/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response } from "express";
import { doc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../../../src/lib/firebase.js";
import { geminiService } from "../services/geminiService.js";
import { BillingService } from "../services/billingService.js";
import { contextBuilder } from "../services/contextBuilder.js";
import { memoryInjector } from "../services/memoryInjector.js";
import { promptEngine } from "../services/promptEngine.js";
import { streamHandler } from "../utils/streamHandler.js";
import { Message } from "../../../src/types/message.js";

export class ChatController {
  /**
   * Handles POST /api/chat/stream
   * Stream response from Google Gemini with context and memory injection.
   */
  public async handleStream(req: Request, res: Response): Promise<void> {
    const userId = (req.headers["x-user-id"] as string) || "usr-guest";
    const { chatId, message, settings } = req.body;

    if (!chatId || !message) {
      res.status(400).json({ error: "Missing required parameter 'chatId' or 'message'." });
      return;
    }

    // 1. Pre-validation checks before establishing stream pipeline
    if (!geminiService.hasApiKey()) {
      res.status(400).json({
        error: "API Key Registry Offline",
        message: "No GEMINI_API_KEY was found in the environment context. Please provide an active key in the Settings panel."
      });
      return;
    }

    try {
      const quotaCheck = await BillingService.verifyAndTrackUsage(userId, "messagesPerDay", 1);
      if (!quotaCheck.allowed) {
        res.status(429).json({
          error: "Sensory Quota Limit Over",
          message: `Your daily usage allocation of ${quotaCheck.limits.messagesPerDay} messages/day has been reached on the Free Sandbox tier. Elevate your entitlement on the SaaS Tiers page.`
        });
        return;
      }
    } catch (quotaErr) {
      console.warn("[QuotaCheck] Error bypassed:", quotaErr);
    }

    // 2. Establish SSE streaming pipeline
    streamHandler.establishSSEHeaders(res);
    const stopHeartbeat = streamHandler.startHeartbeat(res);

    const assistantMessageId = `msg-${Math.random().toString(36).substr(2, 9)}`;
    let accumulatedText = "";
    let isFinished = false;

    try {
      // 2. Fetch and rank long-term memory facts matching user message
      const recallLimit = settings?.memoryEnabled === false ? 0 : 5;
      const relevantMemories = recallLimit > 0 
        ? await memoryInjector.fetchAndRankMemories(userId, message, recallLimit)
        : [];
      const memoryBlock = memoryInjector.buildMemoryPromptBlock(relevantMemories);

      // 3. Build historic context from Firestore
      const conversationContext = await contextBuilder.buildContext(userId, chatId);

      // 4. Construct personalized system prompt
      const systemInstruction = promptEngine.buildSystemInstruction({
        userNickname: settings?.userNickname || "Observer",
        systemInstructionOverride: (settings?.systemInstruction || "") + "\n\n" + memoryBlock,
        mode: settings?.mode || "fast",
      });

      // 5. Initialize streaming placeholder in Firestore
      const placeholderMessage: Message = {
        id: assistantMessageId,
        role: "model",
        content: "",
        status: "streaming",
        timestamp: new Date().toISOString(),
      };
      await setDoc(doc(db, "users", userId, "chats", chatId, "messages", assistantMessageId), placeholderMessage);

      // 6. Invoke Gemini API generate stream
      const stream = await geminiService.generateStream(
        conversationContext,
        systemInstruction,
        settings?.temperature !== undefined ? Number(settings.temperature) : 0.7,
        settings?.mode || "fast"
      );

      // Handle client connection drop cleanly
      req.on("close", async () => {
        if (!isFinished) {
          console.log(`[ChatController] Streaming interrupted by client close on ID: ${assistantMessageId}`);
          try {
            await updateDoc(doc(db, "users", userId, "chats", chatId, "messages", assistantMessageId), {
              content: accumulatedText || "[Streaming interrupted by user]",
              status: "failed",
            });
          } catch (e) {
            console.error("[ChatController] Failed to finalize interrupted message:", e);
          }
          stopHeartbeat();
        }
      });

      // 7. Iterate and pipeline chunks in real time
      for await (const chunk of stream) {
        if (chunk.text) {
          accumulatedText += chunk.text;
          streamHandler.sendSSEChunk(res, { text: chunk.text });
        }
      }

      // 8. Safely finalize final content in database
      await updateDoc(doc(db, "users", userId, "chats", chatId, "messages", assistantMessageId), {
        content: accumulatedText,
        status: "completed",
      });

      isFinished = true;
      stopHeartbeat();
      streamHandler.terminateStream(res);

    } catch (err: any) {
      console.error("[ChatController] Stream exception occurred:", err);
      stopHeartbeat();

      // If database placeholder was created, mark it as failed
      try {
        await updateDoc(doc(db, "users", userId, "chats", chatId, "messages", assistantMessageId), {
          content: accumulatedText + `\n\n[Transmission failure: ${err.message || err}]`,
          status: "failed",
        });
      } catch (dbErr) {
        console.error("[ChatController] Could not update failed status in DB:", dbErr);
      }

      // Send error state to front-end SSE channel
      streamHandler.sendSSEChunk(res, { 
        error: "Engine Transmission Error",
        message: err.message || "A pipeline error occurred while steaming results." 
      });
      res.end();
    }
  }

  /**
   * Handles POST /api/chat/message
   * Non-streaming direct message endpoint.
   */
  public async handleMessage(req: Request, res: Response): Promise<void> {
    const userId = (req.headers["x-user-id"] as string) || "usr-guest";
    const { chatId, message, settings } = req.body;

    if (!chatId || !message) {
      res.status(400).json({ error: "Missing required parameter 'chatId' or 'message'." });
      return;
    }

    if (!geminiService.hasApiKey()) {
      res.status(400).json({
        error: "API Key Registry Offline",
        message: "No GEMINI_API_KEY was found in the environment context. Please provide an active key in the Settings panel."
      });
      return;
    }

    try {
      const quotaCheck = await BillingService.verifyAndTrackUsage(userId, "messagesPerDay", 1);
      if (!quotaCheck.allowed) {
        res.status(429).json({
          error: "Sensory Quota Limit Over",
          message: `Your daily usage allocation of ${quotaCheck.limits.messagesPerDay} messages/day has been reached on the Free Sandbox tier. Elevate your entitlement on the SaaS Tiers page.`
        });
        return;
      }
    } catch (quotaErr) {
      console.warn("[QuotaCheck] Error bypassed:", quotaErr);
    }

    try {
      const recallLimit = settings?.memoryEnabled === false ? 0 : 5;
      const relevantMemories = recallLimit > 0 
        ? await memoryInjector.fetchAndRankMemories(userId, message, recallLimit)
        : [];
      const memoryBlock = memoryInjector.buildMemoryPromptBlock(relevantMemories);
      const conversationContext = await contextBuilder.buildContext(userId, chatId);

      const systemInstruction = promptEngine.buildSystemInstruction({
        userNickname: settings?.userNickname || "Observer",
        systemInstructionOverride: (settings?.systemInstruction || "") + "\n\n" + memoryBlock,
        mode: settings?.mode || "fast",
      });

      const client = geminiService.getClient();
      const model = settings?.mode === "deep" || settings?.mode === "code"
        ? "gemini-3.1-pro-preview"
        : "gemini-3.5-flash";

      const result = await client.models.generateContent({
        model,
        contents: conversationContext,
        config: {
          systemInstruction,
          temperature: settings?.temperature !== undefined ? Number(settings.temperature) : 0.7,
        }
      });

      const contentText = result.text || "";
      const assistantMessageId = `msg-${Math.random().toString(36).substr(2, 9)}`;

      const assistantMessage: Message = {
        id: assistantMessageId,
        role: "model",
        content: contentText,
        status: "completed",
        timestamp: new Date().toISOString(),
      };

      await setDoc(doc(db, "users", userId, "chats", chatId, "messages", assistantMessageId), assistantMessage);

      res.json({
        chatId,
        message: assistantMessage,
      });

    } catch (err: any) {
      console.error("[ChatController] Direct response exception:", err);
      res.status(500).json({
        error: "Engine Direct Error",
        message: err.message || "An error occurred during synchronous request processing."
      });
    }
  }

  /**
   * Handles POST /api/chat/regenerate
   * Regenerates a response for the latest user message in the specified chat.
   */
  public async handleRegenerate(req: Request, res: Response): Promise<void> {
    const userId = (req.headers["x-user-id"] as string) || "usr-guest";
    const { chatId, settings } = req.body;

    if (!chatId) {
      res.status(400).json({ error: "Missing required parameter 'chatId'." });
      return;
    }

    try {
      const context = await contextBuilder.buildContext(userId, chatId);
      if (context.length === 0) {
        res.status(400).json({ error: "Cannot regenerate response for an empty chat history." });
        return;
      }

      // The last user message is the prompt we want to regenerate against
      // Find the last user message from the context array
      let lastUserMessage = "";
      for (let i = context.length - 1; i >= 0; i--) {
        if (context[i].role === "user") {
          const parts = context[i].parts;
          if (parts && parts.length > 0 && parts[0].text) {
            lastUserMessage = parts[0].text;
            break;
          }
        }
      }

      if (!lastUserMessage) {
        res.status(400).json({ error: "No user prompts found inside conversation context to regenerate response." });
        return;
      }

      if (!geminiService.hasApiKey()) {
        res.status(400).json({
          error: "API Key Registry Offline",
          message: "No GEMINI_API_KEY was found in the environment context. Please provide an active key in the Settings panel."
        });
        return;
      }

      try {
        const quotaCheck = await BillingService.verifyAndTrackUsage(userId, "messagesPerDay", 1);
        if (!quotaCheck.allowed) {
          res.status(429).json({
            error: "Sensory Quota Limit Over",
            message: `Your daily usage allocation of ${quotaCheck.limits.messagesPerDay} messages/day has been reached on the Free Sandbox tier. Elevate your entitlement on the SaaS Tiers page.`
          });
          return;
        }
      } catch (quotaErr) {
        console.warn("[QuotaCheck] Error bypassed:", quotaErr);
      }

      // Establish SSE stream pipeline
      streamHandler.establishSSEHeaders(res);
      const stopHeartbeat = streamHandler.startHeartbeat(res);

      const assistantMessageId = `msg-${Math.random().toString(36).substr(2, 9)}`;
      let accumulatedText = "";
      let isFinished = false;

      // Build context and memory blocks
      const recallLimit = settings?.memoryEnabled === false ? 0 : 5;
      const relevantMemories = recallLimit > 0 
        ? await memoryInjector.fetchAndRankMemories(userId, lastUserMessage, recallLimit)
        : [];
      const memoryBlock = memoryInjector.buildMemoryPromptBlock(relevantMemories);

      const systemInstruction = promptEngine.buildSystemInstruction({
        userNickname: settings?.userNickname || "Observer",
        systemInstructionOverride: (settings?.systemInstruction || "") + "\n\n" + memoryBlock,
        mode: settings?.mode || "fast",
      });

      // Save a placeholder message in DB
      const placeholderMessage: Message = {
        id: assistantMessageId,
        role: "model",
        content: "",
        status: "streaming",
        timestamp: new Date().toISOString(),
      };
      await setDoc(doc(db, "users", userId, "chats", chatId, "messages", assistantMessageId), placeholderMessage);

      // Trigger Stream
      const stream = await geminiService.generateStream(
        context,
        systemInstruction,
        settings?.temperature !== undefined ? Number(settings.temperature) : 0.7,
        settings?.mode || "fast"
      );

      req.on("close", async () => {
        if (!isFinished) {
          try {
            await updateDoc(doc(db, "users", userId, "chats", chatId, "messages", assistantMessageId), {
              content: accumulatedText || "[Regeneration interrupted by user]",
              status: "failed",
            });
          } catch (e) {
            console.error("[ChatController] Regeneration update check failed:", e);
          }
          stopHeartbeat();
        }
      });

      for await (const chunk of stream) {
        if (chunk.text) {
          accumulatedText += chunk.text;
          streamHandler.sendSSEChunk(res, { text: chunk.text });
        }
      }

      // finalized write
      await updateDoc(doc(db, "users", userId, "chats", chatId, "messages", assistantMessageId), {
        content: accumulatedText,
        status: "completed",
      });

      isFinished = true;
      stopHeartbeat();
      streamHandler.terminateStream(res);

    } catch (err: any) {
      console.error("[ChatController] Regeneration stream exception:", err);
      streamHandler.sendSSEChunk(res, { 
        error: "Engine Regeneration Error", 
        message: err.message || "A pipeline error occurred while regenerating streaming response." 
      });
      res.end();
    }
  }

  /**
   * Handles GET /api/chat/history/:chatId
   * Retrieves full chronological context history from Firestore.
   */
  public async handleHistory(req: Request, res: Response): Promise<void> {
    const userId = (req.headers["x-user-id"] as string) || "usr-guest";
    const chatId = req.params.chatId;

    if (!chatId) {
      res.status(400).json({ error: "Chat ID parameter is required." });
      return;
    }

    try {
      const messages = await contextBuilder.buildContext(userId, chatId, 100);
      res.json({
        chatId,
        messages,
      });
    } catch (err: any) {
      console.error("[ChatController] Failed to resolve message history:", err);
      res.status(500).json({
        error: "History Fetch Failure",
        message: err.message || "Could not retrieve message history context from document database."
      });
    }
  }
}

export const chatController = new ChatController();
