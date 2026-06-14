/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { useChats } from "../hooks/useChats";
import { useMessages } from "../hooks/useMessages";
import { Chat } from "../types/chat";
import { Message } from "../types/message";

export interface ChatContextType {
  chats: Chat[];
  loadingChats: boolean;
  activeChat: Chat | null;
  activeChatId: string | null;
  setActiveChatId: (id: string | null) => void;
  messages: Message[];
  loadingMessages: boolean;
  hasMoreMessages: boolean;
  loadMoreMessages: (pageSize?: number) => Promise<void>;
  createChat: (title: string) => Promise<Chat>;
  renameChat: (chatId: string, title: string) => Promise<void>;
  deleteChat: (chatId: string) => Promise<void>;
  pinChat: (chatId: string, isPinned: boolean) => Promise<void>;
  archiveChat: (chatId: string, isArchived: boolean) => Promise<void>;
  sendMessage: (content: string, role?: Message["role"], attachedFiles?: Message["attachedFiles"]) => Promise<Message>;
  updateMessageStatus: (messageId: string, status: Message["status"], content?: string) => Promise<void>;
  error: Error | null;
}

export const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useContext(AuthContext);
  const userId = auth?.user?.id;

  const {
    chats,
    loading: loadingChats,
    error: chatsError,
    createChat,
    renameChat,
    pinChat,
    archiveChat,
    deleteChat,
  } = useChats(userId);

  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // Derive active chat
  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  const {
    messages,
    loading: loadingMessages,
    error: messagesError,
    hasMore: hasMoreMessages,
    loadMoreMessages,
    sendMessage,
    updateMessageStatus,
  } = useMessages(userId, activeChatId || undefined);

  // Automatically select the first chat if none is selected and chats exist
  useEffect(() => {
    if (!activeChatId && chats.length > 0) {
      setActiveChatId(chats[0].id);
    }
  }, [chats, activeChatId]);

  const value: ChatContextType = {
    chats,
    loadingChats,
    activeChat,
    activeChatId,
    setActiveChatId,
    messages,
    loadingMessages,
    hasMoreMessages,
    loadMoreMessages,
    createChat,
    renameChat,
    deleteChat,
    pinChat,
    archiveChat,
    sendMessage,
    updateMessageStatus,
    error: chatsError || messagesError,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
}
