interface Props {
  suggestions: string[];
  onPick: (text: string) => void;
}

export default function SuggestionChips({ suggestions, onPick }: Props) {
  return (
    <div className="grid w-full gap-3 sm:grid-cols-3">
      {suggestions.map((s) => (
        <button
          key={s}
          onClick={() => onPick(s)}
          className="rounded-2xl border border-ink-700 bg-ink-850 px-4 py-3 text-left text-sm text-zinc-300 transition hover:border-zinc-500 hover:bg-ink-800 hover:text-white"
        >
          {s}
        </button>
      ))}
    </div>
  );
}
