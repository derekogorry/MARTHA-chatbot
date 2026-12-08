import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Settings as SettingsIcon } from "lucide-react";
import MessageList from "../components/chat/MessageList";
import Composer from "../components/chat/Composer";
import SuggestionChips from "../components/chat/SuggestionChips";
import Sidebar from "../components/chat/Sidebar";
import SettingsDialog from "../components/chat/SettingsDialog";
import MarthaWatermark from "../components/brand/MarthaWatermark";
import { SUGGESTIONS } from "../data/mock/suggestions";
import { useAuth } from "../context/AuthContext";
import { useChat } from "../hooks/useChat";
import { useResponseStyle } from "../hooks/useResponseStyle";

export default function ChatPage() {
  const navigate = useNavigate();
  const { session, logout } = useAuth();
  const role = session?.role ?? "guest";
  const email = session?.email ?? null;
  const { style, setStyle } = useResponseStyle();
  const chat = useChat(style, Boolean(email));

  const [collapsed, setCollapsed] = useState(false); // desktop rail
  const [mobileOpen, setMobileOpen] = useState(false); // mobile drawer
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeTitle =
    chat.conversations.find((c) => c.id === chat.activeId)?.title ?? "New chat";

  const handleLogout = () => {
    setSettingsOpen(false);
    logout();
    navigate("/");
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-ink-950 text-zinc-100">
      <Sidebar
        conversations={chat.conversations}
        activeId={chat.activeId}
        email={email}
        role={role}
        open={mobileOpen}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((c) => !c)}
        onClose={() => setMobileOpen(false)}
        onNew={() => {
          chat.newChat();
          setMobileOpen(false);
        }}
        onSelect={(id) => {
          chat.selectChat(id);
          setMobileOpen(false);
        }}
        onOpenSettings={() => {
          setSettingsOpen(true);
          setMobileOpen(false);
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 px-3 sm:px-5">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open sidebar"
            className="rounded-xl p-2 text-zinc-300 hover:bg-ink-800 md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-300">
            {activeTitle}
          </h1>
          <span className="hidden rounded-full bg-ink-800 px-2.5 py-1 text-xs capitalize text-zinc-400 sm:inline">
            {role}
          </span>
          <button
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings"
            className="rounded-xl p-2 text-zinc-400 hover:bg-ink-800 hover:text-white"
          >
            <SettingsIcon className="h-5 w-5" />
          </button>
        </header>

        {/* conversation area: watermark layer (fixed) behind a scrolling layer */}
        <div className="relative min-h-0 flex-1">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0 flex items-end justify-center pb-6 sm:pb-10"
          >
            <MarthaWatermark className="w-44 sm:w-60 lg:w-72" opacity={0.07} />
          </div>

          <div className="chat-scroll absolute inset-0 z-10 overflow-y-auto">
            <div className="mx-auto w-full max-w-3xl px-4 pb-28 pt-4 sm:px-6 sm:pb-36">
              {chat.historyLoading ? (
                <p className="mt-10 text-center text-zinc-500">Loading chat...</p>
              ) : chat.messages.length === 0 ? (
                <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
                  <h2 className="text-2xl font-semibold sm:text-3xl">Hi, I'm MARTHA</h2>
                  <p className="mt-2 max-w-md text-zinc-400">
                    {role === "employee"
                      ? "Ask me about MARTA policies and procedures."
                      : "Ask me about riding MARTA: fares, accessibility and more."}
                  </p>
                  <div className="mt-8 w-full max-w-2xl">
                    <SuggestionChips suggestions={SUGGESTIONS[role]} onPick={chat.send} />
                  </div>
                </div>
              ) : (
                <MessageList messages={chat.messages} isLoading={chat.isLoading} />
              )}
            </div>
          </div>
        </div>

        <Composer
          onSend={chat.send}
          disabled={chat.busy}
          avatarState={chat.avatarState}
        />
      </div>

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        email={email}
        role={role}
        style={style}
        onStyleChange={setStyle}
        onLogout={handleLogout}
        onSignIn={() => navigate("/login")}
      />
    </div>
  );
}
