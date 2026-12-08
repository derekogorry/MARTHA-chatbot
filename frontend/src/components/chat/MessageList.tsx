import { useEffect, useRef } from "react";
import type { ChatMessage } from "../../types";
import MessageBubble from "./MessageBubble";

interface Props {
  messages: ChatMessage[];
  isLoading: boolean;
}

export default function MessageList({ messages, isLoading }: Props) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  return (
    <div className="space-y-7">
      {messages.map((m) => (
        <MessageBubble key={m.id} message={m} />
      ))}
      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-1.5 py-1 text-sm text-zinc-500"
        >
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
          <span className="ml-1">Searching...</span>
        </div>
      )}
      <div ref={endRef} />
    </div>
  );
}
