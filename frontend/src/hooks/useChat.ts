import { useCallback, useEffect, useState } from "react";
import type { AvatarState, ChatMessage, Conversation, ResponseStyle } from "../types";
import * as chatApi from "../services/chatApi";

const LOCAL = "local-"; // ids not (yet) known to the server

const makeTitle = (text: string) =>
  text.length > 40 ? text.slice(0, 40).trimEnd() + "..." : text;

const errorMessage = (text: string): ChatMessage => ({
  id: crypto.randomUUID(),
  author: "assistant",
  content: text,
});

export function useChat(style: ResponseStyle, signedIn: boolean) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null); // null = new chat screen
  const [loadingId, setLoadingId] = useState<string | null>(null); // waiting on a reply
  const [historyLoadingId, setHistoryLoadingId] = useState<string | null>(null);

  // Signed-in users: load their saved chat list once.
  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    chatApi
      .listConversations()
      .then((list) => {
        if (cancelled) return;
        setConversations((cs) => {
          const have = new Set(cs.map((c) => c.id));
          return [...cs, ...list.filter((c) => !have.has(c.id))];
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  const active = conversations.find((c) => c.id === activeId);
  const messages = active?.messages ?? [];
  const isLoading = loadingId !== null && loadingId === activeId;
  const historyLoading = historyLoadingId !== null && historyLoadingId === activeId;

  const addMessage = (convId: string, msg: ChatMessage) =>
    setConversations((cs) =>
      cs.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, msg] } : c)),
    );

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loadingId !== null || historyLoadingId !== null) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        author: "user",
        content: trimmed,
      };

      // A brand-new chat gets a temporary local id until the server assigns a real one.
      const isNew = activeId === null;
      const localId = activeId ?? LOCAL + crypto.randomUUID();

      if (isNew) {
        setConversations((cs) => [
          { id: localId, title: makeTitle(trimmed), messages: [userMsg], loaded: true },
          ...cs,
        ]);
        setActiveId(localId);
      } else {
        addMessage(localId, userMsg);
      }

      setLoadingId(localId);
      try {
        const serverId = signedIn && !localId.startsWith(LOCAL) ? Number(localId) : null;
        const res = await chatApi.sendChat(trimmed, style, serverId);

        // Signed in: swap the temporary id for the server's id (and its title).
        const finalId = signedIn && res.conversation ? String(res.conversation.id) : localId;
        const finalTitle = signedIn && res.conversation ? res.conversation.title : undefined;

        setConversations((cs) =>
          cs.map((c) =>
            c.id === localId
              ? {
                  ...c,
                  id: finalId,
                  title: finalTitle ?? c.title,
                  messages: [...c.messages, res.reply],
                }
              : c,
          ),
        );
        setActiveId((cur) => (cur === localId ? finalId : cur));
      } catch {
        addMessage(localId, errorMessage("Sorry, something went wrong. Please try again."));
      } finally {
        setLoadingId(null);
      }
    },
    [activeId, loadingId, historyLoadingId, signedIn, style],
  );

  const newChat = useCallback(() => setActiveId(null), []);

  const selectChat = useCallback(
    (id: string) => {
      setActiveId(id);
      const conv = conversations.find((c) => c.id === id);
      if (!signedIn || !conv || conv.loaded || id.startsWith(LOCAL)) return;

      setHistoryLoadingId(id);
      chatApi
        .getConversation(id)
        .then((full) =>
          setConversations((cs) => cs.map((c) => (c.id === id ? full : c))),
        )
        .catch(() =>
          setConversations((cs) =>
            cs.map((c) =>
              c.id === id
                ? { ...c, messages: [errorMessage("Could not load this chat.")] }
                : c,
            ),
          ),
        )
        .finally(() => setHistoryLoadingId((cur) => (cur === id ? null : cur)));
    },
    [conversations, signedIn],
  );

  // Derived, never stored separately.
  const last = messages[messages.length - 1];
  const avatarState: AvatarState = isLoading
    ? "thinking"
    : last?.author === "assistant" && last.sources?.length
      ? "presenting"
      : "greeting";

  return {
    conversations,
    activeId,
    messages,
    isLoading,
    historyLoading,
    busy: loadingId !== null || historyLoadingId !== null,
    send,
    newChat,
    selectChat,
    avatarState,
  };
}
