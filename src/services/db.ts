/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  doc, 
  collection, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  startAfter, 
  serverTimestamp,
  addDoc
} from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../lib/firebase";
import { Chat, Message, MemoryFact, AISettings, UserProfile, AttachedFile } from "../types";

/**
 * DATABASE OPERATIONS PATH SCHEMES:
 * 1. Users: `users/{userId}`
 * 2. Chats: `users/{userId}/chats/{chatId}`
 * 3. Messages: `users/{userId}/chats/{chatId}/messages/{messageId}`
 * 4. Memories: `users/{userId}/memories/{memoryId}`
 * 5. Settings: `users/{userId}/settings/workspace`
 */

// ==========================================
// Phase 1 & 2: User Profile Services
// ==========================================

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  const path = `users/${userId}`;
  try {
    const docRef = doc(db, "users", userId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return docSnap.data() as UserProfile;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveUserProfile(userId: string, profile: Partial<UserProfile>): Promise<void> {
  const path = `users/${userId}`;
  try {
    const docRef = doc(db, "users", userId);
    await setDoc(docRef, profile, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// ==========================================
// Phase 3: Chat Management System
// ==========================================

export interface ChatNodeMetadata {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  lastUpdatedAt: string;
  isPinned?: boolean;
  isArchived?: boolean;
}

/**
 * Creates/initializes a new Chat Thread.
 */
export async function createChatNode(userId: string, chatTitle: string): Promise<ChatNodeMetadata> {
  const chatId = `chat-${Math.random().toString(36).substr(2, 9)}`;
  const path = `users/${userId}/chats/${chatId}`;
  
  const nowStr = new Date().toLocaleDateString();
  const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const metadata: ChatNodeMetadata = {
    id: chatId,
    userId,
    title: chatTitle,
    createdAt: `${nowStr} ${timeStr}`,
    lastUpdatedAt: `${nowStr} ${timeStr}`,
    isPinned: false,
    isArchived: false
  };

  try {
    const chatDocRef = doc(db, "users", userId, "chats", chatId);
    await setDoc(chatDocRef, metadata);
    return metadata;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

/**
 * Fetch all chat metadata records for a user.
 */
export async function listChatNodes(userId: string): Promise<ChatNodeMetadata[]> {
  const path = `users/${userId}/chats`;
  try {
    const subcollRef = collection(db, "users", userId, "chats");
    const q = query(subcollRef, orderBy("lastUpdatedAt", "desc"));
    const snap = await getDocs(q);
    
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: userId,
        title: data.title || "Untitled Session",
        createdAt: data.createdAt || "",
        lastUpdatedAt: data.lastUpdatedAt || "",
        isPinned: !!data.isPinned,
        isArchived: !!data.isArchived
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

/**
 * Renames an active chat node.
 */
export async function renameChatNode(userId: string, chatId: string, nextTitle: string): Promise<void> {
  const path = `users/${userId}/chats/${chatId}`;
  try {
    const chatDocRef = doc(db, "users", userId, "chats", chatId);
    const stamp = `${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    await updateDoc(chatDocRef, {
      title: nextTitle,
      lastUpdatedAt: stamp
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

/**
 * Pins or unpins a chat node.
 */
export async function togglePinChatNode(userId: string, chatId: string, isPinned: boolean): Promise<void> {
  const path = `users/${userId}/chats/${chatId}`;
  try {
    const chatDocRef = doc(db, "users", userId, "chats", chatId);
    await updateDoc(chatDocRef, { isPinned });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

/**
 * Archives or unarchives a chat node.
 */
export async function toggleArchiveChatNode(userId: string, chatId: string, isArchived: boolean): Promise<void> {
  const path = `users/${userId}/chats/${chatId}`;
  try {
    const chatDocRef = doc(db, "users", userId, "chats", chatId);
    await updateDoc(chatDocRef, { isArchived });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

/**
 * Hard deletes a chat node alongside nested messages.
 */
export async function deleteChatNode(userId: string, chatId: string): Promise<void> {
  const path = `users/${userId}/chats/${chatId}`;
  try {
    const chatDocRef = doc(db, "users", userId, "chats", chatId);
    
    // Deleting messages sub-collection documents first (client side batch)
    const messagesRef = collection(db, "users", userId, "chats", chatId, "messages");
    const msgsSnap = await getDocs(messagesRef);
    for (const d of msgsSnap.docs) {
      await deleteDoc(d.ref);
    }
    
    // Delete the chat node itself
    await deleteDoc(chatDocRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ==========================================
// Phase 4: Message System
// ==========================================

/**
 * Creates/appends a visual text message speech to a designated chat folder.
 */
export async function appendMessage(
  userId: string, 
  chatId: string, 
  role: "user" | "model" | "assistant" | "system", 
  content: string,
  attachedFiles?: AttachedFile[]
): Promise<Message> {
  const messageId = `msg-${Math.random().toString(36).substr(2, 9)}`;
  const path = `users/${userId}/chats/${chatId}/messages/${messageId}`;
  
  const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  
  const payload: Message = {
    id: messageId,
    role: (role === "assistant" || role === "system" ? "model" : role) as "user" | "model" | "assistant",
    content,
    timestamp: timeStr,
    attachedFiles: attachedFiles || []
  };

  try {
    const msgDocRef = doc(db, "users", userId, "chats", chatId, "messages", messageId);
    await setDoc(msgDocRef, payload);

    // Force update of parent chat timestamp
    const chatDocRef = doc(db, "users", userId, "chats", chatId);
    const stamp = `${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    await updateDoc(chatDocRef, {
      lastUpdatedAt: stamp
    });

    return payload;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

/**
 * Queries and fetches messages from the chat thread.
 * Supports pagination via startAfter parameter with limit constraint.
 */
export async function fetchMessages(
  userId: string,
  chatId: string,
  pageSize = 50,
  lastVisibleDoc?: any
): Promise<{ messages: Message[]; lastVisible: any }> {
  const path = `users/${userId}/chats/${chatId}/messages`;
  try {
    const messagesRef = collection(db, "users", userId, "chats", chatId, "messages");
    let q = query(messagesRef, orderBy("timestamp", "asc"), limit(pageSize));
    
    if (lastVisibleDoc) {
      q = query(messagesRef, orderBy("timestamp", "asc"), startAfter(lastVisibleDoc), limit(pageSize));
    }
    
    const snap = await getDocs(q);
    const messages = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        role: data.role as "user" | "model" | "assistant",
        content: data.content || "",
        timestamp: data.timestamp || "",
        attachedFiles: data.attachedFiles || []
      } as Message;
    });

    return {
      messages,
      lastVisible: snap.docs[snap.docs.length - 1] || null
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

/**
 * Edits a message text.
 */
export async function editMessageText(
  userId: string,
  chatId: string,
  messageId: string,
  newContent: string
): Promise<void> {
  const path = `users/${userId}/chats/${chatId}/messages/${messageId}`;
  try {
    const msgDocRef = doc(db, "users", userId, "chats", chatId, "messages", messageId);
    await updateDoc(msgDocRef, {
      content: newContent
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// ==========================================
// Phase 5: Memory System (Cognitive Facts)
// ==========================================

export async function fetchMemoryFacts(userId: string): Promise<MemoryFact[]> {
  const path = `users/${userId}/memories`;
  try {
    const collRef = collection(db, "users", userId, "memories");
    const snap = await getDocs(collRef);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        text: data.text || "",
        category: data.category || "General Preference",
        timestamp: data.timestamp || ""
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function appendMemoryFact(
  userId: string, 
  text: string, 
  category = "User Preferences"
): Promise<MemoryFact> {
  const memoryId = `fact-${Math.random().toString(36).substr(2, 9)}`;
  const path = `users/${userId}/memories/${memoryId}`;
  
  const fact: MemoryFact = {
    id: memoryId,
    text,
    category,
    timestamp: new Date().toLocaleDateString()
  };

  try {
    const docRef = doc(db, "users", userId, "memories", memoryId);
    await setDoc(docRef, fact);
    return fact;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteMemoryFact(userId: string, memoryId: string): Promise<void> {
  const path = `users/${userId}/memories/${memoryId}`;
  try {
    const docRef = doc(db, "users", userId, "memories", memoryId);
    await deleteDoc(docRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ==========================================
// Phase 6: System Settings (Singletons)
// ==========================================

export async function fetchAISettings(userId: string): Promise<AISettings | null> {
  const path = `users/${userId}/settings/workspace`;
  try {
    const docRef = doc(db, "users", userId, "settings", "workspace");
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    
    const data = snap.data();
    return {
      temperature: data.temperature !== undefined ? data.temperature : 0.7,
      systemInstruction: data.systemInstruction || "",
      userNickname: data.userNickname || "Observer",
      memoryEnabled: data.memoryEnabled !== undefined ? data.memoryEnabled : true,
      voiceSettings: data.voiceSettings || {
        prebuiltVoiceName: "Kore",
        speakingSpeed: 1.0,
        volume: 100
      }
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveAISettings(userId: string, settings: AISettings): Promise<void> {
  const path = `users/${userId}/settings/workspace`;
  try {
    const docRef = doc(db, "users", userId, "settings", "workspace");
    await setDoc(docRef, settings, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
