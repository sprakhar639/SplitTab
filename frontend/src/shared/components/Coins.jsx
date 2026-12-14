import { useId } from "react";

function Stack({ x, y, count, id }) {
  const coins = Array.from({ length: count }, (_, i) => y - i * 14);

  return (
    <g>
      {coins.map((cy) => (
        <g key={cy}>
          <path d={`M${x - 34} ${cy} v10 a34 13 0 0 0 68 0 v-10 Z`} fill={`url(#${id}-side)`} />
          <ellipse cx={x} cy={cy} rx="34" ry="13" fill={`url(#${id}-top)`} />
          <ellipse cx={x} cy={cy} rx="22" ry="8" fill="none" stroke="#1d9a52" strokeOpacity="0.55" strokeWidth="2" />
        </g>
      ))}
    </g>
  );
}

export default function Coins({ className = "" }) {
  const id = useId();

  return (
    <svg viewBox="0 0 150 130" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#a8f5be" />
          <stop offset="1" stopColor="#2fc36c" />
        </linearGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#1fa75a" />
          <stop offset="1" stopColor="#0b7a3e" />
        </linearGradient>
      </defs>
      <Stack x={46} y={104} count={3} id={id} />
      <Stack x={102} y={96} count={5} id={id} />
    </svg>
  );
}
