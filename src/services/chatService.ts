/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  doc, 
  collection, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  orderBy, 
  onSnapshot,
  writeBatch
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { Chat } from "../types/chat";

export const chatService = {
  /**
   * Initializes a new Chat Node inside Firestore.
   */
  async createChat(userId: string, title: string): Promise<Chat> {
    const chatId = `chat-${Math.random().toString(36).substr(2, 9)}`;
    const path = `users/${userId}/chats/${chatId}`;
    const nowISO = new Date().toISOString();

    const newChat: Chat = {
      id: chatId,
      userId,
      title,
      createdAt: nowISO,
      lastUpdatedAt: nowISO,
      isPinned: false,
      isArchived: false,
    };

    try {
      const docRef = doc(db, "users", userId, "chats", chatId);
      await setDoc(docRef, newChat);
      return newChat;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  },

  /**
   * Renames a specific chat node.
   */
  async renameChat(userId: string, chatId: string, title: string): Promise<void> {
    const path = `users/${userId}/chats/${chatId}`;
    const nowISO = new Date().toISOString();
    try {
      const docRef = doc(db, "users", userId, "chats", chatId);
      await updateDoc(docRef, {
        title,
        lastUpdatedAt: nowISO,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  },

  /**
   * Pins or unpins a chat node.
   */
  async pinChat(userId: string, chatId: string, isPinned: boolean): Promise<void> {
    const path = `users/${userId}/chats/${chatId}`;
    try {
      const docRef = doc(db, "users", userId, "chats", chatId);
      await updateDoc(docRef, { isPinned });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  },

  /**
   * Archives or unarchives a chat node.
   */
  async archiveChat(userId: string, chatId: string, isArchived: boolean): Promise<void> {
    const path = `users/${userId}/chats/${chatId}`;
    try {
      const docRef = doc(db, "users", userId, "chats", chatId);
      await updateDoc(docRef, { isArchived });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  },

  /**
   * Deletes a chat node along with all its nested messages in a single atomic batch.
   */
  async deleteChat(userId: string, chatId: string): Promise<void> {
    const path = `users/${userId}/chats/${chatId}`;
    try {
      const docRef = doc(db, "users", userId, "chats", chatId);
      const msgsColl = collection(db, "users", userId, "chats", chatId, "messages");
      const msgsSnap = await getDocs(msgsColl);
      
      const batch = writeBatch(db);
      msgsSnap.docs.forEach((snapDoc) => {
        batch.delete(snapDoc.ref);
      });
      batch.delete(docRef);
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  },

  /**
   * Fetches all user chats (non-real-time fallback).
   */
  async fetchChats(userId: string): Promise<Chat[]> {
    const path = `users/${userId}/chats`;
    try {
      const collRef = collection(db, "users", userId, "chats");
      const q = query(collRef, orderBy("lastUpdatedAt", "desc"));
      const snap = await getDocs(q);
      return snap.docs.map((doc) => doc.data() as Chat);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  },

  /**
   * Setup a real-time snapshot subscription to the chats collection.
   */
  subscribeToChats(
    userId: string, 
    onUpdate: (chats: Chat[]) => void, 
    onError?: (err: Error) => void
  ): () => void {
    const path = `users/${userId}/chats`;
    const collRef = collection(db, "users", userId, "chats");
    const q = query(collRef, orderBy("lastUpdatedAt", "desc"));
    
    return onSnapshot(
      q,
      (snapshot) => {
        const chats = snapshot.docs.map((doc) => doc.data() as Chat);
        onUpdate(chats);
      },
      (err) => {
        if (onError) {
          onError(err);
        } else {
          handleFirestoreError(err, OperationType.LIST, path);
        }
      }
    );
  }
};
