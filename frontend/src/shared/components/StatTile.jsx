import { ArrowDownRight, ArrowUpRight } from "lucide-react";

// "You're owed" (green) and "You owe" (red) summary tiles.
export default function StatTile({
  tone = "green",
  label,
  amount,
  caption,
  className = "",
}) {
  const owed = tone === "green";
  const Icon = owed ? ArrowUpRight : ArrowDownRight;

  return (
    <div
      className={`${owed ? "st-tile-green" : "st-tile-red"} flex min-w-0 items-center gap-2.5 p-3 md:gap-4 md:p-4 md:px-5 ${className}`}
    >
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-full md:size-12 ${
          owed ? "bg-[#c9eed3] text-leaf" : "bg-[#fbc9c9] text-rose"
        }`}
      >
        <Icon className="size-5 md:size-6" strokeWidth={2.2} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium leading-tight text-ink/85 md:text-[14px]">
          {label}
        </p>
        <p
          className={`text-[22px] font-extrabold leading-tight tracking-tight md:text-[26px] ${
            owed ? "text-brand" : "text-[#b91c1c]"
          }`}
        >
          {amount}
        </p>
        {caption && (
          <p className="text-[12px] leading-tight text-ink/65 md:hidden">
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}
