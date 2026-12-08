import type { ResponseStyle } from "../../types";

const OPTIONS: { value: ResponseStyle; label: string; hint: string }[] = [
  { value: "direct", label: "Direct", hint: "Short and to the point" },
  { value: "warm", label: "Warm", hint: "Friendly and conversational" },
  { value: "guiding", label: "Guiding", hint: "Step by step, with follow-ups" },
];

interface Props {
  value: ResponseStyle;
  onChange: (s: ResponseStyle) => void;
}

export default function StylePicker({ value, onChange }: Props) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
        Response style
      </legend>
      <div className="grid gap-2">
        {OPTIONS.map((o) => (
          <label
            key={o.value}
            className={`flex cursor-pointer flex-col rounded-xl border px-4 py-2.5 transition focus-within:ring-2 focus-within:ring-marta-blue/60 ${
              value === o.value
                ? "border-marta-blue bg-marta-blue/10"
                : "border-ink-700 hover:border-zinc-500"
            }`}
          >
            <input
              type="radio"
              name="response-style"
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            <span className="text-sm font-medium text-zinc-100">{o.label}</span>
            <span className="text-xs text-zinc-500">{o.hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
