/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, MessageSquare, History, Search, User, 
  Settings, Award, HelpCircle, Menu, X, Plus, LogOut, LayoutDashboard,
  Sun, Moon, ShieldCheck
} from "lucide-react";

import { Chat, Message, AttachedFile, AISettings, MemoryFact, UserProfile } from "./types";
import LandingView from "./components/LandingView";
import LoginView from "./components/LoginView";
import RegisterView from "./components/RegisterView";
import ChatView from "./components/ChatView";
import HistoryView from "./components/HistoryView";
import SearchView from "./components/SearchView";
import ProfileView from "./components/ProfileView";
import SettingsView from "./components/SettingsView";
import PricingPage from "./pages/PricingPage";
import HelpView from "./components/HelpView";
import { AdminConsole } from "./admin/AdminConsole";
import { useAdmin } from "./admin/hooks/useAdmin";
import { useAuth } from "./context/AuthContext";

export default function App() {
  // --- 1. STATE INITIALIZATION ---
  const { user: authUser, logout: authLogout } = useAuth();
  const { isAdmin } = useAdmin();

  const [activeView, setActiveView] = useState<string>("landing");
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  // Sync state when firebase user changes
  useEffect(() => {
    if (authUser) {
      setCurrentUser(authUser);
    } else {
      setCurrentUser(null);
    }
  }, [authUser]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState<boolean>(false);
  const [theme, setTheme] = useState<"light" | "dark">(
    (localStorage.getItem("totoo_theme") as "light" | "dark") || "dark"
  );

  // System Configs state
  const [settings, setSettings] = useState<AISettings>({
    temperature: 0.7,
    systemInstruction: "You are TOTOO AI, a world-class premium assistant.",
    userNickname: "Observer",
    voiceSettings: {
      prebuiltVoiceName: "Kore",
      speakingSpeed: 1.0,
      volume: 100
    },
    memoryEnabled: true
  });

  const [memoryFacts, setMemoryFacts] = useState<MemoryFact[]>([]);

  // Update theme on DOM
  useEffect(() => {
    if (theme === "light") {
      document.documentElement.classList.add("theme-light");
      document.documentElement.classList.remove("theme-dark");
    } else {
      document.documentElement.classList.remove("theme-light");
      document.documentElement.classList.add("theme-dark");
    }
    localStorage.setItem("totoo_theme", theme);
  }, [theme]);

  // --- 2. LOCALSTORAGE PERSISTENT SYNCHRONIZER ---
  useEffect(() => {
    // Load claims on mount
    const cachedUser = localStorage.getItem("totoo_user");
    const cachedChats = localStorage.getItem("totoo_chats");
    const cachedSettings = localStorage.getItem("totoo_settings");
    const cachedFacts = localStorage.getItem("totoo_facts");
    const cachedView = localStorage.getItem("totoo_view");

    if (cachedUser) setCurrentUser(JSON.parse(cachedUser));
    if (cachedChats) {
      const parsedChats = JSON.parse(cachedChats);
      setChats(parsedChats);
      if (parsedChats.length > 0) {
        setSelectedChatId(parsedChats[0].id);
      }
    }
    if (cachedSettings) setSettings(JSON.parse(cachedSettings));
    if (cachedFacts) setMemoryFacts(JSON.parse(cachedFacts));
    if (cachedView) {
      const view = cachedView;
      // If user remains logged in, restore active view, else reset to landing
      if (cachedUser && ["chat", "history", "search", "profile", "settings", "subscription", "help"].includes(view)) {
        setActiveView(view);
      }
    }
  }, []);

  // Write changes back to localStorage
  const saveToLocal = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // --- 3. DOCK HANDLERS & OPERATIONS ---

  // Trigger New Chat Session
  const handleCreateNewChat = () => {
    const newChatId = "chat-" + Math.random().toString(36).substr(2, 9);
    const newChat: Chat = {
      id: newChatId,
      title: `Prompt Session Node ${chats.length + 1}`,
      messages: [],
      createdAt: new Date().toLocaleString(),
      lastUpdatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedChats = [newChat, ...chats];
    setChats(updatedChats);
    setSelectedChatId(newChatId);
    saveToLocal("totoo_chats", updatedChats);
    
    // Jump to chat terminal
    setActiveView("chat");
    setShowMobileSidebar(false);
  };

  // Select/load active chat thread
  const handleSelectChat = (chatId: string) => {
    setSelectedChatId(chatId);
    setActiveView("chat");
    setShowMobileSidebar(false);
  };

  // Delete Chat Node
  const handleDeleteChat = (chatId: string) => {
    const remaining = chats.filter((c) => c.id !== chatId);
    setChats(remaining);
    saveToLocal("totoo_chats", remaining);

    if (selectedChatId === chatId) {
      if (remaining.length > 0) {
        setSelectedChatId(remaining[0].id);
      } else {
        setSelectedChatId(null);
      }
    }
  };

  // Delete all messages in the active thread
  const handleClearActiveChat = () => {
    if (!selectedChatId) return;
    const updated = chats.map((c) => {
      if (c.id === selectedChatId) {
        return { ...c, messages: [] };
      }
      return c;
    });
    setChats(updated);
    saveToLocal("totoo_chats", updated);
  };

  // Save AI Memory Fact
  const handleSaveFact = (factText: string) => {
    const newFact: MemoryFact = {
      id: "fact-" + Math.random().toString(36).substr(2, 9),
      text: factText,
      category: "Personal Preference",
      timestamp: new Date().toLocaleDateString()
    };
    const updated = [newFact, ...memoryFacts];
    setMemoryFacts(updated);
    saveToLocal("totoo_facts", updated);
  };

  const handleDeleteFact = (factId: string) => {
    const remaining = memoryFacts.filter((f) => f.id !== factId);
    setMemoryFacts(remaining);
    saveToLocal("totoo_facts", remaining);
  };

  const handleClearAllFacts = () => {
    setMemoryFacts([]);
    saveToLocal("totoo_facts", []);
  };

  // Login handler
  const handleLoginSuccess = (profile: UserProfile) => {
    setCurrentUser(profile);
    saveToLocal("totoo_user", profile);

    // Bootstrap first chat folder if chats list empty
    if (chats.length === 0) {
      const initialChatId = "chat-init";
      const initialChat: Chat = {
        id: initialChatId,
        title: "Hello TOTOO Node",
        messages: [
          {
            id: "msg-init-1",
            role: "model",
            content: "Welcome to TOTOO AI. I am your premium neural co-pilot.\n\nTinker with System Instructions in Settings, save memories dynamically, or drop file graphics into this workspace and prompt me. What can we analyze today?",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ],
        createdAt: new Date().toLocaleString(),
        lastUpdatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChats([initialChat]);
      setSelectedChatId(initialChatId);
      saveToLocal("totoo_chats", [initialChat]);
    }

    setActiveView("chat");
    localStorage.setItem("totoo_view", "chat");
  };

  // Sign out
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("totoo_user");
    localStorage.removeItem("totoo_view");
    setActiveView("landing");
  };

  // Navigate views
  const handleNavigate = (view: string) => {
    setActiveView(view);
    localStorage.setItem("totoo_view", view);
    setShowMobileSidebar(false);
  };

  // --- 4. CORE CHAT SSE API CLIENT CONDUIT ---
  const handleSendMessage = async (content: string, files: AttachedFile[]) => {
    if (!selectedChatId) return;

    // Build the user message block
    const userMessage: Message = {
      id: "user-msg-" + Math.random().toString(36).substr(2, 9),
      role: "user",
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachedFiles: files
    };

    // Locate active chat and append user prompt
    const activeChat = chats.find((c) => c.id === selectedChatId);
    if (!activeChat) return;

    const messageHistoryWithNew = [...activeChat.messages, userMessage];

    // Optimistically update frontend UI states
    const updatedChatsInitially = chats.map((c) => {
      if (c.id === selectedChatId) {
        return {
          ...c,
          messages: messageHistoryWithNew,
          lastUpdatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      }
      return c;
    });

    setChats(updatedChatsInitially);
    saveToLocal("totoo_chats", updatedChatsInitially);
    setIsStreaming(true);

    // Generate secondary assistant placeholder to append stream chunks
    const assistantMessageId = "ai-msg-" + Math.random().toString(36).substr(2, 9);
    let cumulativeResponseText = "";

    try {
      // Execute post command request proxying to local server
      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messageHistoryWithNew,
          settings
        })
      });

      if (!response.ok) {
        let errorData = { error: "Transmission Overload", message: "An unknown service interruption occurred." };
        try {
          const bodyText = await response.text();
          const parsed = JSON.parse(bodyText);
          if (parsed.error || parsed.message) {
            errorData = parsed;
          }
        } catch {
          // Fallback parsing failed
        }
        throw new Error(`[${errorData.error || "Process Fault"}] ${errorData.message || "Interrupted pipeline"}`);
      }

      if (!response.body) {
        throw new Error("Wired streaming socket is unavailable.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let partialLine = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const decodedChunk = decoder.decode(value, { stream: true });
        const lines = (partialLine + decodedChunk).split("\n");
        partialLine = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith("data: ")) {
            const dataString = trimmed.slice(6);
            if (dataString === "[DONE]") {
              break;
            }
            try {
              const parsed = JSON.parse(dataString);
              if (parsed.text || parsed.error) {
                if (parsed.text) {
                  cumulativeResponseText += parsed.text;
                } else if (parsed.error) {
                  cumulativeResponseText += `\n\n⚠️ **[System Alert - ${parsed.error}]**\n\n${parsed.message || "An error occurred during response generation."}\n\n`;
                }

                // Sync UI state with live stream text progressive segments
                setChats((currentChats) =>
                  currentChats.map((c) => {
                    if (c.id === selectedChatId) {
                      // Check if message block exists, if not construct it, else append contents
                      const msgIdx = c.messages.findIndex((m) => m.id === assistantMessageId);
                      if (msgIdx === -1) {
                        return {
                          ...c,
                          messages: [
                            ...c.messages,
                            {
                              id: assistantMessageId,
                              role: "model",
                              content: cumulativeResponseText,
                              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                            }
                          ]
                        };
                      } else {
                        const modifiedMsgs = [...c.messages];
                        modifiedMsgs[msgIdx] = {
                          ...modifiedMsgs[msgIdx],
                          content: cumulativeResponseText
                        };
                        return { ...c, messages: modifiedMsgs };
                      }
                    }
                    return c;
                  })
                );
              }
            } catch (err) {
              // Partial block JSON parse failure is normal in SSE splitting
            }
          }
        }
      }

    } catch (apiError: any) {
      console.error("Core streaming fetch crashed:", apiError);
      
      const errorMsg = apiError.message || "Interrupted connection or network timeout.";
      const errorTitle = errorMsg.includes("[") ? errorMsg.match(/\[(.*?)\]/)?.[1] || "Process Fault" : "Process Fault";
      const cleanErrorMsg = errorMsg.replace(/\[.*?\]\s*/, "");

      cumulativeResponseText = `⚠️ **[System Alert - ${errorTitle}]**\n\n${cleanErrorMsg}\n\n*Please verify API key validity, daily message quotas, or network connection states.*`;
      
      setChats((curr) =>
        curr.map((c) => {
          if (c.id === selectedChatId) {
            const msgIdx = c.messages.findIndex((m) => m.id === assistantMessageId);
            if (msgIdx === -1) {
              return {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id: assistantMessageId,
                    role: "model",
                    content: cumulativeResponseText,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  }
                ]
              };
            } else {
              const modifiedMsgs = [...c.messages];
              modifiedMsgs[msgIdx] = {
                ...modifiedMsgs[msgIdx],
                content: cumulativeResponseText
              };
              return { ...c, messages: modifiedMsgs };
            }
          }
          return c;
        })
      );
    } finally {
      setIsStreaming(false);
      // Ensure local state cache matches absolute final outputs
      setChats((finalChats) => {
        saveToLocal("totoo_chats", finalChats);
        return finalChats;
      });
    }
  };

  const handleRegenerateLast = () => {
    if (!selectedChatId) return;
    const activeChat = chats.find((c) => c.id === selectedChatId);
    if (!activeChat || activeChat.messages.length === 0) return;

    // Exclude last model response
    const messages = [...activeChat.messages];
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.role === "assistant" || lastMsg.role === "model") {
      messages.pop();
    }

    // Capture prompt copy to submit again
    const lastUserPrompt = messages[messages.length - 1];
    if (!lastUserPrompt) return;

    // Delete last prompts
    const resetChats = chats.map((c) => {
      if (c.id === selectedChatId) {
        return { ...c, messages };
      }
      return c;
    });

    setChats(resetChats);
    saveToLocal("totoo_chats", resetChats);

    // Call submit pipeline with last copy prompt
    handleSendMessage(lastUserPrompt.content, lastUserPrompt.attachedFiles || []);
  };

  // Update Settings Claims
  const handleUpdateSettings = (updated: AISettings) => {
    setSettings(updated);
    saveToLocal("totoo_settings", updated);
  };

  // Update User Profile claims
  const handleUpdateUser = (updated: Partial<UserProfile>) => {
    if (!currentUser) return;
    const next = { ...currentUser, ...updated };
    setCurrentUser(next);
    saveToLocal("totoo_user", next);
  };

  const handleQuickStart = () => {
    // Skip to guest profile bypass directly
    const guestUser: UserProfile = {
      id: "usr-bypass",
      email: "sandbox@totoo.ai",
      name: "Sandbox Guest",
      avatar: "",
      tier: "Pro",
      joinedAt: new Date().toLocaleDateString(),
      promptsCount: 5,
      tokensEstimated: 8500
    };
    handleLoginSuccess(guestUser);
  };

  const activeChat = chats.find((c) => c.id === selectedChatId) || null;

  // --- 5. VISUAL RENDERING SWITCHER ---
  const renderDashboardView = () => {
    switch (activeView) {
      case "chat":
        return (
          <ChatView 
            chat={activeChat}
            settings={settings}
            onSendMessage={handleSendMessage}
            onClearChat={handleClearActiveChat}
            onRegenerateLast={handleRegenerateLast}
            isStreaming={isStreaming}
            onSaveFact={handleSaveFact}
          />
        );
      case "history":
        return (
          <HistoryView 
            chats={chats}
            onSelectChat={handleSelectChat}
            onDeleteChat={handleDeleteChat}
          />
        );
      case "search":
        return (
          <SearchView 
            chats={chats}
            onSelectChat={handleSelectChat}
          />
        );
      case "profile":
        return (
          <ProfileView 
            currentUser={currentUser!}
            onUpdateUser={handleUpdateUser}
          />
        );
      case "settings":
        return (
          <SettingsView 
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            memoryFacts={memoryFacts}
            onDeleteFact={handleDeleteFact}
            onClearAllFacts={handleClearAllFacts}
            theme={theme}
            onToggleTheme={() => setTheme(theme === "light" ? "dark" : "light")}
            currentUser={currentUser!}
            chats={chats}
          />
        );
      case "subscription":
        return (
          <PricingPage 
            currentUser={currentUser!}
            onUpdateUser={handleUpdateUser}
          />
        );
      case "help":
        return <HelpView />;
      case "admin":
        return <AdminConsole onBackToApp={() => handleNavigate("chat")} />;
      default:
        return <div className="p-8 text-center text-sys-text-muted">Selection unavailable.</div>;
    }
  };

  // Render promotional landing files if unauthenticated
  if (!currentUser || ["landing", "login", "register"].includes(activeView)) {
    return (
      <AnimatePresence mode="wait">
        <motion.div 
          key={activeView}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="min-h-screen bg-sys-bg"
        >
          {activeView === "landing" && (
            <LandingView 
              onNavigate={handleNavigate} 
              onQuickStart={handleQuickStart} 
            />
          )}
          {activeView === "login" && (
            <LoginView 
              onNavigate={handleNavigate} 
              onLoginSuccess={handleLoginSuccess} 
            />
          )}
          {activeView === "register" && (
            <RegisterView 
              onNavigate={handleNavigate} 
              onRegisterSuccess={handleLoginSuccess} 
            />
          )}
        </motion.div>
      </AnimatePresence>
    );
  }

  // Else, render the premium Dashboard layout surrounded by the Left Sidebar
  return (
    <div id="totoo-app-root" className="h-screen w-screen bg-sys-bg text-sys-text-high font-sans flex overflow-hidden relative">
      
      {/* Mobile Header bar */}
      <div className="lg:hidden absolute top-4 left-4 z-50">
        <button 
          id="mobile-nav-toggle"
          onClick={() => setShowMobileSidebar(!showMobileSidebar)}
          className="p-3 bg-sys-surface border border-sys-border text-sys-text-high rounded-xl hover:border-sys-accent shadow-md cursor-pointer transition-colors"
        >
          {showMobileSidebar ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* LEFT SIDEBAR (Collapsible Drawer on mobile viewport) */}
      <div 
        id="sidebar-wrapper"
        className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-sys-border bg-sys-surface flex flex-col justify-between transition-transform duration-350 transform lg:translate-x-0 lg:static shrink-0 ${
          showMobileSidebar ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Brand header */}
          <div className="h-16 px-5 border-b border-sys-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-gradient-to-tr from-sys-accent to-sys-purple flex items-center justify-center shadow-[0_0_12px_rgba(0,240,255,0.35)]">
                <Sparkles className="w-4 h-4 text-sys-bg" />
              </div>
              <span className="font-display font-black text-sm tracking-widest bg-gradient-to-r from-sys-text-high to-sys-accent bg-clip-text text-transparent">
                TOTOO AI
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                className="p-1.5 rounded-lg border border-sys-border bg-sys-bg hover:bg-sys-card text-sys-text-high hover:text-sys-accent transition-all cursor-pointer flex items-center justify-center"
                title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
              >
                {theme === "light" ? <Moon className="w-3.5 h-3.5 text-sys-text-high" /> : <Sun className="w-3.5 h-3.5 text-sys-accent" />}
              </button>
              
              <button 
                onClick={() => setShowMobileSidebar(false)}
                className="lg:hidden p-1.5 hover:bg-sys-bg text-sys-text-muted hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* New Chat action shortcut */}
          <div className="p-4 shrink-0">
            <button 
              id="sidebar-new-chat-btn"
              onClick={handleCreateNewChat}
              className="w-full py-3 px-4 bg-sys-bg border border-sys-border hover:border-sys-accent/40 rounded-xl text-xs font-bold text-sys-text-high flex items-center justify-center gap-1.5 hover:shadow-[0_0_15px_rgba(0,240,255,0.15)] transition-all cursor-pointer group"
            >
              <Plus className="w-4 h-4 text-sys-accent group-hover:scale-110 transition-transform" /> START NEW CHAT
            </button>
          </div>

          {/* Navigational directory routers */}
          <nav className="px-3 py-2 space-y-1.5 border-b border-sys-border shrink-0">
            <button 
              id="sidebar-chat-nav"
              onClick={() => handleNavigate("chat")}
              className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold text-left flex items-center gap-3 transition-colors cursor-pointer ${activeView === "chat" ? "bg-sys-bg text-sys-accent" : "hover:bg-sys-bg text-sys-text-muted hover:text-sys-text-high"}`}
            >
              <MessageSquare className="w-4 w-4 shrink-0" /> Chat Terminal
            </button>
            <button 
              id="sidebar-history-nav"
              onClick={() => handleNavigate("history")}
              className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold text-left flex items-center gap-3 transition-colors cursor-pointer ${activeView === "history" ? "bg-sys-bg text-sys-accent" : "hover:bg-sys-bg text-sys-text-muted hover:text-sys-text-high"}`}
            >
              <History className="w-4 w-4 shrink-0" /> Session History
            </button>
            <button 
              id="sidebar-search-nav"
              onClick={() => handleNavigate("search")}
              className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold text-left flex items-center gap-3 transition-colors cursor-pointer ${activeView === "search" ? "bg-sys-bg text-sys-accent" : "hover:bg-sys-bg text-sys-text-muted hover:text-sys-text-high"}`}
            >
              <Search className="w-4 w-4 shrink-0" /> Full-Text Search
            </button>
            <button 
              id="sidebar-subscription-nav"
              onClick={() => handleNavigate("subscription")}
              className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold text-left flex items-center gap-3 transition-colors cursor-pointer ${activeView === "subscription" ? "bg-sys-bg bg-gradient-to-r from-sys-accent/10 to-transparent text-sys-accent" : "hover:bg-sys-bg text-sys-text-muted hover:text-sys-text-high"}`}
            >
              <Award className="w-4 w-4 shrink-0 text-sys-purple" /> Service Levels
            </button>
          </nav>

          {/* History scroll links */}
          <div className="flex-grow overflow-y-auto px-3 py-4 space-y-1 text-xs select-none">
            <div className="text-[10px] tracking-widest font-mono text-sys-text-muted uppercase px-4 mb-2.5 font-semibold">Nodes List</div>
            {chats.length === 0 ? (
              <div className="text-center italic py-4 text-sys-text-muted">Folders empty.</div>
            ) : (
              chats.map((c) => (
                <button
                  key={c.id}
                  id={`sidebar-chat-node-${c.id}`}
                  onClick={() => handleSelectChat(c.id)}
                  className={`w-full px-4 py-2 rounded-lg text-left truncate flex items-center gap-2 transition-all ${
                    selectedChatId === c.id && activeView === "chat"
                      ? "bg-sys-bg border-l-2 border-sys-accent text-sys-accent font-semibold" 
                      : "text-sys-text-muted hover:text-sys-text-high hover:translate-x-0.5"
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-60" />
                  <span className="truncate">{c.title}</span>
                </button>
              ))
            )}
          </div>

          {/* User profiles footer link */}
          <div className="p-4 border-t border-sys-border shrink-0 space-y-2 bg-sys-surface">
            <button 
              id="sidebar-profile-nav"
              onClick={() => handleNavigate("profile")}
              className={`w-full p-2 bg-sys-bg border rounded-xl flex items-center gap-3 hover:-translate-y-0.5 transition-all text-left cursor-pointer ${activeView === "profile" ? "border-sys-accent" : "border-sys-border hover:border-sys-card"}`}
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sys-accent to-sys-purple flex items-center justify-center font-display text-xs font-bold text-sys-bg shadow-md">
                {currentUser.name.slice(0, 2)}
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-bold text-sys-text-high truncate">{currentUser.name}</div>
                <div className="text-[10px] text-sys-text-muted truncate">{currentUser.email}</div>
              </div>
            </button>

            <div className="grid grid-cols-2 gap-2 text-[10px] font-bold tracking-wider text-center text-sys-text-muted uppercase font-mono">
              <button 
                id="sidebar-settings-nav"
                onClick={() => handleNavigate("settings")}
                className={`py-2 rounded-lg bg-sys-bg border flex items-center justify-center gap-1.5 cursor-pointer ${activeView === "settings" ? "border-sys-accent text-sys-accent" : "border-sys-border hover:text-white"}`}
              >
                <Settings className="w-3.5 h-3.5" /> SETUP
              </button>
              <button 
                id="sidebar-help-nav"
                onClick={() => handleNavigate("help")}
                className={`py-2 rounded-lg bg-sys-bg border flex items-center justify-center gap-1.5 cursor-pointer ${activeView === "help" ? "border-sys-accent text-sys-accent" : "border-sys-border hover:text-white"}`}
              >
                <HelpCircle className="w-3.5 h-3.5" /> HELP
              </button>
            </div>

            {isAdmin && (
              <button 
                id="btn-sidebar-admin-portal"
                onClick={() => handleNavigate("admin")}
                className={`w-full py-2 px-3 border rounded-xl flex items-center justify-center gap-1.5 text-[10px] uppercase font-mono font-bold tracking-wider transition-all cursor-pointer ${
                  activeView === "admin"
                    ? "bg-cyan-950/40 border-cyan-500/40 text-cyan-400"
                    : "bg-sys-bg border-sys-border hover:border-cyan-500/30 text-sys-text-muted hover:text-cyan-300"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" /> SECURITY ADMIN
              </button>
            )}

            <button 
              id="sidebar-logout-btn"
              onClick={handleLogout}
              className="w-full py-1.5 text-[10px] uppercase font-mono tracking-widest text-red-400 hover:text-red-500 hover:underline flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Clear Authentication
            </button>
          </div>
        </div>
      </div>

      {/* Main Display routing viewport */}
      <div className="flex-grow flex flex-col h-full overflow-hidden min-w-0">
        <AnimatePresence mode="wait">
          <motion.div 
            key={activeView + "-" + selectedChatId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="flex-grow h-full overflow-hidden"
          >
            {renderDashboardView()}
          </motion.div>
        </AnimatePresence>
      </div>

    </div>
  );
}
