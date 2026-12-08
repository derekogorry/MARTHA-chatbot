export type AvatarState = "greeting" | "thinking" | "presenting";
export type UserRole = "employee" | "guest";
export type ResponseStyle = "direct" | "warm" | "guiding";

export interface Source {
  title: string;
  note?: string;
}

export interface ChatMessage {
  id: string;
  author: "user" | "assistant";
  content: string;
  sources?: Source[];
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  loaded: boolean; // false = only the title is known; messages load on demand
}
