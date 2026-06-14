/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { app, BrowserWindow, globalShortcut, Menu, Tray, nativeImage } from "electron";
import * as path from "path";

let mainWindow: BrowserWindow | null = null;
let appTray: Tray | null = null;

// Replace with production hosted target URL
const WEB_APP_URL = "https://ais-dev-fk3kaez64fpynee7g6wow2-921142532041.europe-west2.run.app";

function createDesktopWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "Serra AI Desktop",
    backgroundColor: "#0d0e15",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Load the web app client into Electron container
  mainWindow.loadURL(WEB_APP_URL);

  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  // Register Global Keyboard Shortcuts for fluid UX
  // CommandOrControl + Shift + M brings app forward instantly (HUD Mode Shift)
  globalShortcut.register("CommandOrControl+Shift+M", () => {
    if (mainWindow) {
      if (mainWindow.isFocused()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });

  // CommandOrControl + F11 toggles Fullscreen focus state
  globalShortcut.register("F11", () => {
    if (mainWindow) {
      const state = mainWindow.isFullscreen();
      mainWindow.setFullScreen(!state);
    }
  });
}

// Setup background system tray icon capabilities
function configureSystemTray() {
  // Generate a basic 16x16 pixel icon for demonstration purposes
  const trayIcon = nativeImage.createEmpty();
  appTray = new Tray(trayIcon);
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Launch Serra Workspace",
      click: () => {
        mainWindow?.show();
        mainWindow?.focus();
      }
    },
    {
      label: "Toggle Fullscreen HUD",
      click: () => {
        if (mainWindow) {
          mainWindow.setFullScreen(!mainWindow.isFullscreen());
        }
      }
    },
    { type: "separator" },
    {
      label: "Terminate Session",
      click: () => {
        app.quit();
      }
    }
  ]);

  appTray.setToolTip("Serra AI Co-Pilot");
  appTray.setContextMenu(contextMenu);
}

app.whenReady().then(() => {
  createDesktopWindow();
  configureSystemTray();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createDesktopWindow();
    }
  });
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
