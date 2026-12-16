import { isEnabled } from "../../../config/features";
import { Plus, Users } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import KebabMenu from "../../../shared/components/KebabMenu";
import { GroupTile } from "../../../shared/components/Tiles";
import {
  formatRupees,
  formatSignedRupees,
} from "../../../shared/utils/formatCurrency";
import { groupIconKey } from "../../overview/overview.utils";

function balanceView(balance) {
  if (balance > 0) return { tone: "text-leaf", caption: "You're owed" };
  if (balance < 0) return { tone: "text-rose", caption: "You owe" };

  return { tone: "text-ink", caption: "All settled" };
}

// Group row/card. `balance` is the current user's net position in integer
// paise; `showAddExpense` adds the full-width button used on phones.
export default function GroupCard({
  group,
  balance = 0,
  memberCount,
  showAddExpense = false,
}) {
  const navigate = useNavigate();
  const view = balanceView(balance);
  const members = memberCount ?? group.members?.length ?? 0;

  return (
    <div className="st-card relative flex flex-col gap-3 p-4">
      <Link
        to={`/groups/${group.id}`}
        className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 pr-9 focus-visible:outline-2 focus-visible:outline-brand"
      >
        <GroupTile kind={groupIconKey(group.name)} size="lg" />

        <div className="min-w-0">
          <p className="truncate text-[17px] font-extrabold tracking-tight">
            {group.name}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-[13.5px] text-mute">
            <Users className="size-3.5" />
            {members} {members === 1 ? "member" : "members"}
          </p>
        </div>

        <div className="text-right">
          <p className={`text-[19px] font-extrabold tabular-nums ${view.tone}`}>
            {balance === 0 ? formatRupees(0) : formatSignedRupees(balance)}
          </p>
          <p className="text-[13px] text-mute">{view.caption}</p>
        </div>
      </Link>

      <KebabMenu
        className="absolute right-1.5 top-4"
        label={`Options for ${group.name}`}
        items={[
          { label: "Open group", to: `/groups/${group.id}` },
          isEnabled("addExpense") && {
            label: "Add expense",
            to: `/groups/${group.id}/expenses/new`,
          },
          isEnabled("groupMembers") && {
            label: "Members",
            to: `/groups/${group.id}/members`,
          },
        ].filter(Boolean)}
      />

      {showAddExpense && isEnabled("addExpense") && (
        <button
          type="button"
          onClick={() => navigate(`/groups/${group.id}/expenses/new`)}
          className="st-soft flex h-12 items-center justify-center gap-2 rounded-2xl text-[15px] font-bold text-brand transition active:scale-[0.99] md:hidden"
        >
          <Plus className="size-5" strokeWidth={2} />
          Add Expense
        </button>
      )}
    </div>
  );
}
