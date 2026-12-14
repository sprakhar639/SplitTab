import { useId } from "react";

// App icon: green rounded tile with a bold "S" split into two offset parts.
export function LogoMark({ className = "size-9" }) {
  const id = useId();

  return (
    <svg viewBox="0 0 48 48" fill="none" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-t`} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2fd470" />
          <stop offset="1" stopColor="#0a6b40" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={`url(#${id}-t)`} />
      <path d="M33 14H22a6.5 6.5 0 0 0 0 13" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M26 21a6.5 6.5 0 0 1 0 13H15" stroke="#b9f5cf" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo({
  className = "",
  textClass = "text-ink",
  textSize = "text-[22px]",
  markClass = "size-9",
}) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark className={markClass} />
      <span className={`${textSize} font-extrabold tracking-tight ${textClass}`}>SplitTab</span>
    </span>
  );
}
