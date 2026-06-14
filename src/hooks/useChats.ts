/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { chatService } from "../services/chatService";
import { Chat } from "../types/chat";

export function useChats(userId: string | undefined) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId) {
      setChats([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = chatService.subscribeToChats(
      userId,
      (updatedChats) => {
        setChats(updatedChats);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId]);

  const createChat = async (title: string) => {
    if (!userId) throw new Error("No authenticated user ID");
    return chatService.createChat(userId, title);
  };

  const renameChat = async (chatId: string, title: string) => {
    if (!userId) throw new Error("No authenticated user ID");
    return chatService.renameChat(userId, chatId, title);
  };

  const pinChat = async (chatId: string, isPinned: boolean) => {
    if (!userId) throw new Error("No authenticated user ID");
    return chatService.pinChat(userId, chatId, isPinned);
  };

  const archiveChat = async (chatId: string, isArchived: boolean) => {
    if (!userId) throw new Error("No authenticated user ID");
    return chatService.archiveChat(userId, chatId, isArchived);
  };

  const deleteChat = async (chatId: string) => {
    if (!userId) throw new Error("No authenticated user ID");
    return chatService.deleteChat(userId, chatId);
  };

  return {
    chats,
    loading,
    error,
    createChat,
    renameChat,
    pinChat,
    archiveChat,
    deleteChat,
  };
}
