import { useEffect } from "react";

// Same three shapes as the watermark (viewBox 0 0 120 80).
const SHAPES = [
  { id: "left", points: "0,80 0,0 36,31 36,80", color: "#0f6fc6", delay: 0 },
  { id: "middle", points: "42,80 42,36 78,36 78,80", color: "#f7b32b", delay: 0.35 },
  { id: "right", points: "84,80 84,31 120,0 120,80", color: "#f08a24", delay: 0.7 },
];

// A wavy-topped slab, wider than the shapes. The wave repeats every 40 units, so sliding it
// left by exactly 40 loops seamlessly. Its resting top edge sits at y = -4 (above the shapes).
const WAVE = `M-40,-4 q10,-6 20,0 ${"t20,0 ".repeat(11)}L200,100 L-40,100 Z`;

interface Props {
  leaving: boolean; // true once the app is ready: fade out, then call onDone
  onDone: () => void;
}

export default function SplashScreen({ leaving, onDone }: Props) {
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(onDone, 600); // matches the 500ms fade
    return () => clearTimeout(t);
  }, [leaving, onDone]);

  return (
    <div
      role="status"
      aria-hidden={leaving}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-navy-950 transition-opacity duration-500 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <span className="sr-only">Loading MARTHA</span>
      <svg viewBox="-4 -8 128 96" className="w-56 overflow-visible sm:w-72" aria-hidden="true">
        <defs>
          {SHAPES.map((s) => (
            <clipPath key={s.id} id={`splash-clip-${s.id}`}>
              <polygon points={s.points} />
            </clipPath>
          ))}
        </defs>
        {SHAPES.map((s) => (
          <g key={s.id}>
            {/* the empty "glass" */}
            <polygon
              points={s.points}
              fill="rgba(255,255,255,0.05)"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
            {/* the liquid, visible only inside the glass */}
            <g clipPath={`url(#splash-clip-${s.id})`}>
              <g className="splash-rise" style={{ animationDelay: `${s.delay}s` }}>
                <path d={WAVE} fill={s.color} opacity="0.5" className="splash-wave-back" />
                <path d={WAVE} fill={s.color} className="splash-wave" />
              </g>
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
