import { useState } from "react";
import type { ResponseStyle } from "../types";

const KEY = "martha-response-style";
const VALID: ResponseStyle[] = ["direct", "warm", "guiding"];

// Stored in localStorage for now. Phase 3 moves it onto the user's account.
export function useResponseStyle() {
  const [style, setStyleState] = useState<ResponseStyle>(() => {
    try {
      const v = localStorage.getItem(KEY);
      return VALID.includes(v as ResponseStyle) ? (v as ResponseStyle) : "direct";
    } catch {
      return "direct";
    }
  });

  const setStyle = (s: ResponseStyle) => {
    setStyleState(s);
    try {
      localStorage.setItem(KEY, s);
    } catch {
      /* ignore */
    }
  };

  return { style, setStyle };
}
