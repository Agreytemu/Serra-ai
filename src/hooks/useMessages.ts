/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from "react";
import { messageService } from "../services/messageService";
import { Message } from "../types/message";

export function useMessages(userId: string | undefined, chatId: string | undefined) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastVisible, setLastVisible] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    if (!userId || !chatId) {
      setMessages([]);
      setLoading(false);
      setLastVisible(null);
      setHasMore(false);
      return;
    }

    setLoading(true);
    const unsubscribe = messageService.subscribeToMessages(
      userId,
      chatId,
      (updatedMessages) => {
        setMessages(updatedMessages);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId, chatId]);

  /**
   * Pagination loading for historical messages.
   */
  const loadMoreMessages = useCallback(async (pageSize: number = 25) => {
    if (!userId || !chatId || !hasMore) return;

    try {
      const { messages: olderMessages, lastVisible: newLastVisible } = 
        await messageService.fetchMessagesPaginated(userId, chatId, pageSize, lastVisible);

      if (olderMessages.length < pageSize) {
        setHasMore(false);
      }

      setMessages((prev) => {
        const messageMap = new Map<string, Message>(prev.map(m => [m.id, m]));
        olderMessages.forEach(m => messageMap.set(m.id, m));
        return Array.from(messageMap.values()).sort(
          (a: Message, b: Message) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
      });

      setLastVisible(newLastVisible);
    } catch (err) {
      setError(err as Error);
    }
  }, [userId, chatId, lastVisible, hasMore]);

  const sendMessage = async (
    content: string, 
    role: Message["role"] = "user", 
    attachedFiles?: Message["attachedFiles"]
  ) => {
    if (!userId || !chatId) throw new Error("No active session");
    const id = `msg-${Math.random().toString(36).substr(2, 9)}`;
    const newMessage: Omit<Message, "id"> = {
      role,
      content,
      timestamp: new Date().toISOString(),
      status: "sent",
      attachedFiles: attachedFiles || [],
    };
    return messageService.sendMessage(userId, chatId, id, newMessage);
  };

  const updateMessageStatus = async (
    messageId: string, 
    status: Message["status"], 
    content?: string
  ) => {
    if (!userId || !chatId) throw new Error("No active session");
    return messageService.updateMessageStatus(userId, chatId, messageId, status, content);
  };

  return {
    messages,
    loading,
    error,
    hasMore,
    loadMoreMessages,
    sendMessage,
    updateMessageStatus,
  };
}
