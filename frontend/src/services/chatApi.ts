import type { ChatMessage, Conversation, ResponseStyle, Source } from "../types";
import { request } from "./http";

interface ApiMessage {
  id: number | null;
  author: "user" | "assistant";
  content: string;
  sources: Source[] | null;
}
interface ApiSummary {
  id: number;
  title: string;
}
interface ApiDetail extends ApiSummary {
  messages: ApiMessage[];
}

const toMessage = (m: ApiMessage): ChatMessage => ({
  id: m.id !== null ? String(m.id) : crypto.randomUUID(),
  author: m.author,
  content: m.content,
  sources: m.sources ?? undefined,
});

export async function sendChat(
  text: string,
  style: ResponseStyle,
  conversationId: number | null,
) {
  const res = await request<{ conversation: ApiSummary | null; reply: ApiMessage }>(
    "/api/chat",
    {
      method: "POST",
      body: JSON.stringify({ message: text, style, conversation_id: conversationId }),
    },
  );
  return { conversation: res.conversation, reply: toMessage(res.reply) };
}

export async function listConversations(): Promise<Conversation[]> {
  const rows = await request<ApiSummary[]>("/api/conversations");
  return rows.map((r) => ({
    id: String(r.id),
    title: r.title,
    messages: [],
    loaded: false,
  }));
}

export async function getConversation(id: string): Promise<Conversation> {
  const d = await request<ApiDetail>(`/api/conversations/${id}`);
  return {
    id: String(d.id),
    title: d.title,
    messages: d.messages.map(toMessage),
    loaded: true,
  };
}
