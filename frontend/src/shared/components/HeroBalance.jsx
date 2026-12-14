import { Info } from "lucide-react";

import { formatSignedRupees } from "../utils/formatCurrency";
import Coins from "./Coins";
import Sparkline from "./Sparkline";

// The dark green balance card. `value` is integer paise.
export default function HeroBalance({
  label = "Net balance",
  value,
  caption,
  captionClassName = "",
  hint,
  variant = "spark",
  className = "",
}) {
  const tone =
    value > 0 ? "text-neon" : value < 0 ? "text-[#ffb3a7]" : "text-white";

  return (
    <section
      className={`st-hero relative overflow-hidden p-5 md:p-5 ${className}`}
    >
      <div className="flex items-center gap-1.5 text-[16px] font-semibold md:text-[14px]">
        {label}
        {hint && (
          <span
            title={hint}
            className="inline-flex"
            role="img"
            aria-label={hint}
          >
            <Info className="size-[17px] opacity-80" />
          </span>
        )}
      </div>

      <p
        className={`mt-2.5 text-[42px] font-extrabold leading-none tracking-tight md:mt-3 md:text-[44px] ${tone}`}
      >
        {formatSignedRupees(value)}
      </p>

      {caption && (
        <p
          className={`mt-3.5 text-[14.5px] font-medium text-white/90 ${variant === "coins" ? "max-w-[68%]" : ""} ${captionClassName}`}
        >
          {caption}
        </p>
      )}

      {variant === "coins" ? (
        <Coins className="pointer-events-none absolute bottom-3 right-3 h-[58%] max-h-36" />
      ) : (
        <Sparkline
          down={value < 0}
          flat={value === 0}
          className="pointer-events-none absolute bottom-5 right-5 h-[44%] w-[40%]"
        />
      )}
    </section>
  );
}
