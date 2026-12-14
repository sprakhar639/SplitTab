import { useId } from "react";

// Munshi, the friendly assistant.
export default function Mascot({ className = "" }) {
  const id = useId();

  return (
    <svg viewBox="0 0 220 230" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-w`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#e3f2e9" />
        </linearGradient>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#2fbf6b" />
          <stop offset="1" stopColor="#0d7f46" />
        </linearGradient>
      </defs>

      {/* antenna sparks */}
      <g stroke="#1fa65a" strokeWidth="5" strokeLinecap="round">
        <path d="M146 26 156 12" />
        <path d="M160 36 176 30" />
        <path d="M134 18 136 4" />
      </g>

      {/* ground shadow */}
      <ellipse cx="110" cy="216" rx="58" ry="7" fill="#0b5d3f" opacity="0.12" />

      {/* body */}
      <rect x="66" y="132" width="88" height="76" rx="34" fill={`url(#${id}-w)`} stroke="#d5e9dc" />
      <ellipse cx="58" cy="170" rx="13" ry="26" fill={`url(#${id}-w)`} stroke="#d5e9dc" />
      <ellipse cx="162" cy="170" rx="13" ry="26" fill={`url(#${id}-w)`} stroke="#d5e9dc" />
      <circle cx="110" cy="171" r="16" fill={`url(#${id}-g)`} />
      <path
        d="m110 160 3.2 7.8 7.8 3.2-7.8 3.2-3.2 7.8-3.2-7.8-7.8-3.2 7.8-3.2Z"
        fill="#fff"
      />

      {/* headphones */}
      <path d="M40 92C40 52 70 28 110 28s70 24 70 64" stroke="#16965a" strokeWidth="8" strokeLinecap="round" />
      <rect x="22" y="76" width="26" height="46" rx="13" fill={`url(#${id}-g)`} />
      <rect x="172" y="76" width="26" height="46" rx="13" fill={`url(#${id}-g)`} />

      {/* head */}
      <rect x="44" y="40" width="132" height="102" rx="46" fill={`url(#${id}-w)`} stroke="#d5e9dc" />
      <rect x="60" y="60" width="100" height="64" rx="32" fill="#0a3a2a" />
      <path d="M82 94q10-15 20 0" stroke="#dcfbe8" strokeWidth="6" strokeLinecap="round" />
      <path d="M118 94q10-15 20 0" stroke="#dcfbe8" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
