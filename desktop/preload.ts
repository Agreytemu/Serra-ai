/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { contextBridge, ipcRenderer } from "electron";

// Bridge state safely to visual renderer layers
contextBridge.exposeInMainWorld("serraDesktop", {
  platform: process.platform,
  
  // Custom API endpoint to clear cached directory allocations
  clearLocalCache: () => {
    return ipcRenderer.invoke("clear-cache");
  },

  // Toggle fullscreen mode triggers
  toggleFullscreen: () => {
    return ipcRenderer.invoke("toggle-fullscreen");
  }
});
