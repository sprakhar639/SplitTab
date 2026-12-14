import { useId } from "react";

// Decorative zig-zag: up when you will get money, down when you need to pay,
// flat when settled. It does not plot balance history.
const UP = "6,62 40,42 68,52 108,28 138,40 194,8";
const DOWN = "6,8 40,28 68,18 108,42 138,30 194,62";
const FLAT = "6,35 194,35";

export default function Sparkline({
  down = false,
  flat = false,
  className = "",
}) {
  const id = useId();

  return (
    <svg
      viewBox="0 0 200 70"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`${id}-line`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="200"
          y1="0"
          y2="0"
        >
          <stop offset="0" stopColor={down ? "#ff8a7a" : "#3ddc84"} />
          <stop offset="1" stopColor={down ? "#ffb3a7" : "#b6f78a"} />
        </linearGradient>
      </defs>

      <polyline
        points={flat ? FLAT : down ? DOWN : UP}
        fill="none"
        stroke={`url(#${id}-line)`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
