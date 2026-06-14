/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  doc, 
  collection, 
  setDoc, 
  updateDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  startAfter, 
  onSnapshot
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { Message } from "../types/message";

export const messageService = {
  /**
   * Appends or stores a message in the subcollection.
   */
  async sendMessage(
    userId: string,
    chatId: string,
    id: string,
    message: Omit<Message, "id">
  ): Promise<Message> {
    const path = `users/${userId}/chats/${chatId}/messages/${id}`;
    const fullMessage: Message = {
      id,
      ...message,
    };

    try {
      const docRef = doc(db, "users", userId, "chats", chatId, "messages", id);
      await setDoc(docRef, fullMessage);

      // Force-touch the last updated field on parent chat to bump timestamp
      const chatRef = doc(db, "users", userId, "chats", chatId);
      await updateDoc(chatRef, {
        lastUpdatedAt: new Date().toISOString()
      });

      return fullMessage;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  },

  /**
   * Updates an existing message's status and optionally its text content.
   */
  async updateMessageStatus(
    userId: string,
    chatId: string,
    messageId: string,
    status: Message["status"],
    content?: string
  ): Promise<void> {
    const path = `users/${userId}/chats/${chatId}/messages/${messageId}`;
    try {
      const docRef = doc(db, "users", userId, "chats", chatId, "messages", messageId);
      const updates: Partial<Message> = { status };
      if (content !== undefined) {
        updates.content = content;
      }
      await updateDoc(docRef, updates);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  },

  /**
   * Fetches messages chronologically descending but can be flipped for display.
   */
  async fetchMessagesPaginated(
    userId: string,
    chatId: string,
    pageSize: number = 25,
    lastVisibleDoc?: any
  ): Promise<{ messages: Message[]; lastVisible: any }> {
    const path = `users/${userId}/chats/${chatId}/messages`;
    try {
      const collRef = collection(db, "users", userId, "chats", chatId, "messages");
      let q = query(collRef, orderBy("timestamp", "desc"), limit(pageSize));

      if (lastVisibleDoc) {
        q = query(collRef, orderBy("timestamp", "desc"), startAfter(lastVisibleDoc), limit(pageSize));
      }

      const snap = await getDocs(q);
      const messages = snap.docs.map((doc) => doc.data() as Message).reverse();
      return {
        messages,
        lastVisible: snap.docs[snap.docs.length - 1] || null,
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  },

  /**
   * Sets up real-time message stream changes.
   */
  subscribeToMessages(
    userId: string,
    chatId: string,
    onUpdate: (messages: Message[]) => void,
    onError?: (err: Error) => void
  ): () => void {
    const path = `users/${userId}/chats/${chatId}/messages`;
    const collRef = collection(db, "users", userId, "chats", chatId, "messages");
    const q = query(collRef, orderBy("timestamp", "asc"));

    return onSnapshot(
      q,
      (snapshot) => {
        const messages = snapshot.docs.map((doc) => doc.data() as Message);
        onUpdate(messages);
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
