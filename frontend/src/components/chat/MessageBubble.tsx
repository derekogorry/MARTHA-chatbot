import { FileText } from "lucide-react";
import type { ChatMessage } from "../../types";

export default function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.author === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-3xl bg-ink-700 px-5 py-3 text-[15px] leading-7 text-zinc-100 sm:max-w-[75%]">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="max-w-[92%] sm:max-w-[85%]">
        <p className="whitespace-pre-wrap break-words text-[15px] leading-7 text-zinc-200">
          {message.content}
        </p>
        {message.sources && message.sources.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.sources.map((s) => (
              <span
                key={`${s.title}-${s.note ?? ""}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-ink-700 bg-ink-850 px-3 py-1 text-xs text-zinc-300"
              >
                <FileText className="h-3.5 w-3.5 text-marta-blue" />
                {s.title}
                {s.note && (
                  <>
                    <span aria-hidden className="h-1 w-1 rounded-full bg-zinc-600" />
                    <span className="text-zinc-500">{s.note}</span>
                  </>
                )}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
