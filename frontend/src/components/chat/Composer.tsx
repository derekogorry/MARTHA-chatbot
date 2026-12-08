import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import MarthaAvatar from "../avatar/MarthaAvatar";
import type { AvatarState } from "../../types";

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
  avatarState: AvatarState;
}

export default function Composer({ onSend, disabled, avatarState }: Props) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  // Grow with the text, up to 200px, then scroll inside the box.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  const canSend = value.trim().length > 0 && !disabled;

  const submit = () => {
    if (!canSend) return;
    onSend(value);
    setValue("");
  };

  return (
    <div className="relative z-20 shrink-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1 sm:px-4">
      <div className="relative mx-auto w-full lg:w-[min(85%,960px)] xl:w-[min(70%,960px)]">
        {/* Martha peeks out from behind the upper-left corner of the box */}
        <div className="pointer-events-none absolute bottom-full left-3 z-0 -mb-4 sm:left-5">
          <MarthaAvatar
            state={avatarState}
            className="h-[76px] sm:h-[110px] lg:h-[140px]"
          />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="relative z-10 flex min-h-[72px] items-end gap-2 rounded-3xl border border-ink-700 bg-ink-800 p-3 shadow-[0_8px_30px_rgba(0,0,0,0.45)] transition focus-within:border-zinc-500"
        >
          <textarea
            ref={ref}
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              // Enter sends, Shift+Enter adds a new line (ignored while an IME is composing)
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            enterKeyHint="send"
            placeholder="Ask MARTHA anything..."
            aria-label="Message MARTHA"
            className="max-h-[200px] min-h-[44px] flex-1 resize-none bg-transparent px-2 py-2.5 text-[15px] leading-6 text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-marta-blue text-white transition hover:brightness-110 disabled:bg-ink-700 disabled:text-zinc-500"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
        </form>

        <p className="mt-2 text-center text-[11px] text-zinc-500">
          MARTHA answers from the documents it has access to and can make mistakes.
        </p>
      </div>
    </div>
  );
}
