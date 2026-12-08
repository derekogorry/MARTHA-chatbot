import type { AvatarState } from "../../types";

// "variant" is the hook for future outfits (e.g. "default" | "winter").
// Add a folder like /assets/winter/ and extend this map.
const AVATAR_SRC: Record<string, Record<AvatarState, string>> = {
  default: {
    greeting: "/assets/martha-greeting.png",
    thinking: "/assets/martha-thinking.png",
    presenting: "/assets/martha-presenting.png",
  },
};

const ALT: Record<AvatarState, string> = {
  greeting: "MARTHA waving hello",
  thinking: "MARTHA thinking and searching",
  presenting: "MARTHA presenting a document",
};

interface Props {
  state: AvatarState;
  variant?: string;
  size?: number; // px height; omit to size with className (e.g. "h-24 md:h-36")
  className?: string;
}

export default function MarthaAvatar({
  state,
  variant = "default",
  size,
  className = "",
}: Props) {
  const set = AVATAR_SRC[variant] ?? AVATAR_SRC.default;
  return (
    // key forces a remount on state change so the fade-in replays
    <img
      key={state}
      src={set[state]}
      alt={ALT[state]}
      style={size ? { height: size } : undefined}
      className={`w-auto select-none animate-[fadeIn_250ms_ease-out] ${className}`}
      draggable={false}
    />
  );
}
