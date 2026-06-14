/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Application Environment Configuration with Casts for TS compiler
const metaEnv = (import.meta as any).env || {};

export const CONFIG = {
  env: metaEnv.MODE || "development",
  apiBase: "/api",
  isDev: metaEnv.MODE === "development",
  
  // Storage keys
  storageKeys: {
    user: "totoo_user",
    chats: "totoo_chats",
    settings: "totoo_settings",
    facts: "totoo_facts",
    view: "totoo_view",
  },

  // Sandbox mode flag
  useLocalCacheByDefault: true,

  // Firebase configurations
  firebase: {
    apiKey: metaEnv.VITE_FIREBASE_API_KEY || "",
    authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || "",
    projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || "",
    storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || "",
    messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
    appId: metaEnv.VITE_FIREBASE_APP_ID || "",
    firestoreDatabaseId: metaEnv.VITE_FIREBASE_DATABASE_ID || "(default)",
  }
};
