interface Props {
  className?: string; // set the size here, e.g. "w-64"
  opacity?: number; // 0 to 1
  colors?: { left: string; middle: string; right: string };
}

const DEFAULT_COLORS = { left: "#0f6fc6", middle: "#f7b32b", right: "#f08a24" };

// Three quadrilaterals that read as a stylized M: tall outer legs whose tops slope
// down toward the centre, and a lower middle block. Edit the points to reshape it.
export default function MarthaWatermark({
  className = "",
  opacity = 0.07,
  colors = DEFAULT_COLORS,
}: Props) {
  return (
    <svg
      viewBox="0 0 120 80"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      style={{ opacity }}
    >
      <polygon points="0,80 0,0 36,31 36,80" fill={colors.left} />
      <polygon points="42,80 42,36 78,36 78,80" fill={colors.middle} />
      <polygon points="84,80 84,31 120,0 120,80" fill={colors.right} />
    </svg>
  );
}
