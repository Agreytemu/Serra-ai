import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { MobileDrawer } from "./MobileDrawer";
import { SearchPanel } from "./SearchPanel";
import { Chat } from "../../types";

export interface AppShellProps {
  children: React.ReactNode;
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onNavigate: (view: string) => void;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onNavigate,
}) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const closeSidebar = () => setIsSidebarOpen(false);

  const openSearch = () => setIsSearchOpen(true);
  const closeSearch = () => setIsSearchOpen(false);

  const handleSelectChatAndClose = (id: string) => {
    onSelectChat(id);
    closeSidebar();
  };

  const handleNewChatAndClose = () => {
    onNewChat();
    closeSidebar();
  };

  return (
    <div className="h-screen w-screen bg-sys-bg flex flex-col overflow-hidden relative text-sys-text-high">
      {/* 1. Global Command Search Overlay Container */}
      <SearchPanel
        isOpen={isSearchOpen}
        onClose={closeSearch}
        chats={chats}
        onSelectChat={onSelectChat}
      />

      {/* 2. Top Header status utility bar */}
      <TopBar
        onToggleSidebar={toggleSidebar}
        onOpenSearch={openSearch}
        onOpenSettings={() => {
          onNavigate("settings");
          closeSidebar();
        }}
        onOpenProfile={() => {
          onNavigate("profile");
          closeSidebar();
        }}
      />

      {/* 3. Bottom main grid canvas pane */}
      <div className="flex-1 flex overflow-hidden min-w-0 relative">
        {/* Mobile slide-out overlay drawer */}
        <MobileDrawer isOpen={isSidebarOpen} onClose={closeSidebar}>
          <Sidebar
            chats={chats}
            activeChatId={activeChatId}
            onSelectChat={handleSelectChatAndClose}
            onNewChat={handleNewChatAndClose}
            onDeleteChat={onDeleteChat}
          />
        </MobileDrawer>

        {/* Flat desk-size Sidebar (hidden on mobile viewports) */}
        <div className="hidden lg:block shrink-0 h-full">
          <Sidebar
            chats={chats}
            activeChatId={activeChatId}
            onSelectChat={onSelectChat}
            onNewChat={onNewChat}
            onDeleteChat={onDeleteChat}
          />
        </div>

        {/* Core dynamic content router view frame */}
        <main className="flex-1 h-full min-w-0 overflow-hidden relative flex flex-col">
          {children}
        </main>
      </div>
    </div>
  );
};
export default AppShell;
