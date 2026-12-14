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
      className={`${owed ? "st-tile-green" : "st-tile-red"} flex min-w-0 items-center gap-3 p-4 md:gap-4 md:px-5 ${className}`}
    >
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-full ${
          owed ? "bg-[#c9eed3] text-leaf" : "bg-[#fbc9c9] text-rose"
        }`}
      >
        <Icon className="size-6" strokeWidth={2.2} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-medium text-ink/85">{label}</p>
        <p
          className={`text-[26px] font-extrabold leading-tight tracking-tight ${
            owed ? "text-brand" : "text-[#b91c1c]"
          }`}
        >
          {amount}
        </p>
        {caption && (
          <p className="text-[13px] text-ink/65 md:hidden">{caption}</p>
        )}
      </div>
    </div>
  );
}
