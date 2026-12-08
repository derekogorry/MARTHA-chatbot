import { useEffect } from "react";
import { LogIn, LogOut, X } from "lucide-react";
import StylePicker from "./StylePicker";
import type { ResponseStyle, UserRole } from "../../types";

interface Props {
  open: boolean;
  onClose: () => void;
  email: string | null;
  role: UserRole;
  style: ResponseStyle;
  onStyleChange: (s: ResponseStyle) => void;
  onLogout: () => void;
  onSignIn: () => void;
}

export default function SettingsDialog({
  open,
  onClose,
  email,
  role,
  style,
  onStyleChange,
  onLogout,
  onSignIn,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const initial = (email ?? "G").charAt(0).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-full w-full max-w-md overflow-y-auto rounded-3xl border border-ink-700 bg-ink-850 p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 id="settings-title" className="text-lg font-semibold text-zinc-100">
            Profile and settings
          </h2>
          <button
            onClick={onClose}
            aria-label="Close settings"
            autoFocus
            className="rounded-full p-2 text-zinc-400 hover:bg-ink-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-ink-900 p-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-marta-blue text-base font-semibold text-white">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-100">{email ?? "Guest"}</p>
            <p className="text-xs capitalize text-zinc-500">{role} mode</p>
          </div>
        </div>

        <div className="mt-6">
          <StylePicker value={style} onChange={onStyleChange} />
        </div>

        <div className="mt-6">
          {email ? (
            <button
              onClick={onLogout}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-ink-700 px-4 py-2.5 text-sm text-zinc-200 hover:bg-ink-800"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          ) : (
            <div className="space-y-2">
              <button
                onClick={onSignIn}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-marta-blue px-4 py-2.5 text-sm font-medium text-white hover:brightness-110"
              >
                <LogIn className="h-4 w-4" /> Sign in or create an account
              </button>
              <button
                onClick={onLogout}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-ink-700 px-4 py-2.5 text-sm text-zinc-200 hover:bg-ink-800"
              >
                <LogOut className="h-4 w-4" /> End guest session
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
