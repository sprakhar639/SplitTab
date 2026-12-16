import { ChevronRight, CircleCheck, Layers, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";

import FeatureGate from "../../../shared/components/FeatureGate";
import Avatar from "../../../shared/components/Avatar";
import HeroBalance from "../../../shared/components/HeroBalance";
import Loader from "../../../shared/components/Loader";
import { ErrorNotice } from "../../../shared/components/Notice";
import { ActivityTile, IconTile } from "../../../shared/components/Tiles";
import { formatRupees } from "../../../shared/utils/formatCurrency";
import { getMemberNetBalances } from "../../balances/balance.service";
import { getExpenses } from "../../expenses/expense.service";
import {
  buildTrend,
  expenseIconKey,
  memberNameById,
  sameId,
} from "../../overview/overview.utils";
import { getSettlements } from "../../settlements/settlement.service";

function Stat({ icon, label, value }) {
  return (
    <div className="st-card flex min-w-0 flex-col gap-3 p-4 @3xl:flex-row @3xl:items-center @3xl:gap-3 @3xl:px-4 @3xl:py-3">
      <IconTile icon={icon} size="md" className="!rounded-full" />
      <div className="min-w-0">
        <p className="text-[13px] text-ink/75">{label}</p>
        <p className="text-[22px] @3xl:text-[20px] font-extrabold leading-tight tracking-tight">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function GroupOverview() {
  const { group, members, myId, isAdmin } = useOutletContext();

  const [expenses, setExpenses] = useState(null);
  const [settlements, setSettlements] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError("");

      try {
        const [loadedExpenses, loadedSettlements] = await Promise.all([
          getExpenses(group.id),
          getSettlements(group.id),
        ]);

        if (cancelled) return;

        setExpenses(Array.isArray(loadedExpenses) ? loadedExpenses : []);
        setSettlements(
          Array.isArray(loadedSettlements) ? loadedSettlements : [],
        );
      } catch (err) {
        if (!cancelled) setError(err?.message || "Unable to load this group.");
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [group.id]);

  const summary = useMemo(() => {
    if (!expenses) return null;

    const mine = getMemberNetBalances(members, expenses, settlements).find(
      (net) => sameId(net.userId, myId),
    );

    return {
      balance: mine?.amount ?? 0,
      total: expenses.reduce((sum, expense) => sum + expense.amount, 0),
      share: expenses.reduce(
        (sum, expense) =>
          sum +
          (expense.splits.find((split) => sameId(split.userId, myId))?.amount ??
            0),
        0,
      ),
      settled: settlements.reduce(
        (sum, settlement) => sum + settlement.amount,
        0,
      ),
      trend: buildTrend(expenses, settlements, myId),
    };
  }, [expenses, settlements, members, myId]);

  if (error) return <ErrorNotice message={error} />;
  if (!summary) return <Loader label="Loading group…" />;

  const caption =
    summary.balance > 0
      ? "You're owed"
      : summary.balance < 0
        ? "You owe"
        : "All settled up";

  const recent = [...expenses]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  const shownMembers = members.slice(0, 4);
  const extra = members.length - shownMembers.length;

  return (
    <div className="flex flex-col gap-4">
      <FeatureGate feature="groupSummary">
      <div className="grid gap-4 @3xl:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
        <HeroBalance
          label="Group Balance"
          hint="Your net position in this group."
          value={summary.balance}
          caption={caption}
          trend={summary.trend}
          className="md:!py-3.5 [&>p:nth-of-type(1)]:md:!mt-2 [&>p:nth-of-type(1)]:md:!text-[34px] [&>p:nth-of-type(2)]:md:!mt-2"
        />

        <div className="grid grid-cols-3 gap-3 @3xl:contents">
          <Stat
            icon={Layers}
            label="Total Expenses"
            value={formatRupees(summary.total)}
          />
          <Stat
            icon={UserRound}
            label="Your Share"
            value={formatRupees(summary.share)}
          />
          <Stat
            icon={CircleCheck}
            label="Settled"
            value={formatRupees(summary.settled)}
          />
        </div>
      </div>
      </FeatureGate>

      <div className="grid gap-4 @2xl:grid-cols-2 md:items-stretch">
        <FeatureGate feature="groupRecentExpenses">
        <section className="st-card p-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[18px] font-extrabold tracking-tight">
              Recent Expenses
            </h2>
            {recent.length > 0 && (
              <Link
                to={`/groups/${group.id}/expenses`}
                className="text-sm font-bold text-brand hover:underline"
              >
                View all →
              </Link>
            )}
          </div>

          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-mute">
              No expenses yet. Add the first one with “Add Expense”.
            </p>
          ) : (
            <ul className="divide-y divide-black/[0.06]">
              {recent.map((expense) => {
                const payer = memberNameById(members, expense.paidBy.id, myId);
                const verb = payer === "You" ? "You paid" : `${payer} paid`;

                return (
                  <li key={expense.id}>
                    <Link
                      to={`/groups/${group.id}/expenses/${expense.id}`}
                      className="flex items-center gap-3 py-3"
                    >
                      <ActivityTile
                        kind={expenseIconKey(expense.description)}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-bold">
                          {expense.description}
                        </p>
                        <p className="truncate text-[13px] text-mute">
                          {verb} • {members.length} members
                        </p>
                      </div>
                      <span className="text-[16px] font-extrabold tabular-nums">
                        {formatRupees(expense.amount)}
                      </span>
                      <ChevronRight className="size-5 text-ink/70" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        </FeatureGate>

        <FeatureGate feature="groupMembersPreview">
        <section className="st-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[18px] font-extrabold tracking-tight">
              Members ({members.length})
            </h2>
            <Link
              to={`/groups/${group.id}/members`}
              className="text-sm font-bold text-brand hover:underline"
            >
              Manage →
            </Link>
          </div>

          <ul className="grid grid-cols-2 gap-x-4 gap-y-3">
            {shownMembers.map((member) => (
              <li key={member.id} className="flex items-center gap-2.5">
                <Avatar name={member.name} id={member.id} size="size-10" />
                <span className="min-w-0 truncate text-[14px] font-semibold">
                  {sameId(member.id, myId)
                    ? `You${isAdmin ? " (Admin)" : ""}`
                    : member.name}
                </span>
              </li>
            ))}

            {extra > 0 && (
              <li className="flex items-center gap-2.5">
                <span className="grid size-10 place-items-center rounded-full bg-[#dff4e4] text-sm font-extrabold text-brand">
                  +{extra}
                </span>
                <span className="text-[13px] text-mute">{extra} more</span>
              </li>
            )}
          </ul>
        </section>
        </FeatureGate>
      </div>
    </div>
  );
}
