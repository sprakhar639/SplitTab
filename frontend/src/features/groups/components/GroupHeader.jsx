import { isEnabled } from "../../../config/features";
import { ArrowLeft, ArrowLeftRight, Plus } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

import { MobileTopBar } from "../../../shared/components/PageHeader";
import TopActions from "../../../shared/components/TopActions";

function createdLabel(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function GroupHeader({ group, members }) {
  const navigate = useNavigate();
  const base = `/groups/${group.id}`;

  const tabs = [
    { to: base, label: "Overview", end: true },
    { to: `${base}/expenses`, label: "Expenses", feature: "expenseHistory" },
    { to: `${base}/balances`, label: "Balances", feature: "groupBalances" },
    { to: `${base}/members`, label: "Members", feature: "groupMembers" },
    { to: `${base}/settings`, label: "Settings", feature: "groupSettings" },
  ].filter((tab) => !tab.feature || isEnabled(tab.feature));

  const created = createdLabel(group.createdAt);

  return (
    <header className="flex flex-col gap-4">
      <MobileTopBar />

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3 md:gap-4">
          <button
            type="button"
            onClick={() => navigate("/groups")}
            aria-label="Back to groups"
            className="mt-1 grid size-10 shrink-0 place-items-center rounded-full transition hover:bg-black/5"
          >
            <ArrowLeft className="size-6" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-[28px] font-extrabold leading-tight tracking-tight md:text-[30px]">
              {group.name}
            </h1>
            <p className="text-[13.5px] text-mute">
              {members.length} {members.length === 1 ? "member" : "members"}
              {created && ` • Created ${created}`}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 pt-1">
          {isEnabled("addExpense") && (
          <button
            type="button"
            onClick={() => navigate(`${base}/expenses/new`)}
            className="st-primary inline-flex h-12 items-center gap-2 rounded-2xl px-4 text-[15px] font-bold transition active:scale-[0.98] md:px-5"
          >
            <Plus className="size-5" strokeWidth={2} />
            <span className="hidden sm:inline">Add Expense</span>
            <span className="sm:hidden">Add</span>
          </button>
          )}

          {isEnabled("settleUp") && (
          <button
            type="button"
            onClick={() => navigate(`${base}/settle`)}
            aria-label="Settle up"
            title="Settle up"
            className="st-soft hidden h-12 items-center gap-2 rounded-2xl px-3.5 text-[15px] lg:px-4 font-bold text-brand transition active:scale-[0.98] sm:inline-flex"
          >
            <ArrowLeftRight className="size-5" strokeWidth={1.9} />
            <span className="hidden lg:inline">Settle up</span>
          </button>
          )}

          <div className="ml-1 hidden md:block">
            <TopActions />
          </div>
        </div>
      </div>

      <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto border-b border-black/[0.08] px-1">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `relative whitespace-nowrap rounded-t-xl px-5 pb-3 pt-2.5 text-[14.5px] font-bold transition ${
                isActive
                  ? "bg-gradient-to-b from-transparent to-[#e4f6e8] text-brand after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-full after:bg-brand"
                  : "text-ink/80 hover:text-ink"
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
