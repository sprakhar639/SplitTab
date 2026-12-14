import { useEffect, useState } from "react";
import { useLocation, useOutletContext, useParams } from "react-router-dom";

import FeatureGate from "../../../shared/components/FeatureGate";
import Loader from "../../../shared/components/Loader";
import formatDate from "../../../shared/utils/formatDate";
import BalanceCard from "../../balances/components/BalanceCard";
import useMyBalance from "../../balances/hooks/useMyBalance";
import ExpenseCard from "../../expenses/components/ExpenseCard";
import { getExpenses } from "../../expenses/expense.service";
import GroupMembers from "../components/GroupMembers";

function groupByDay(expenses) {
  const days = new Map();

  for (const expense of expenses) {
    const day = formatDate(expense.createdAt, {
      year: undefined,
    }).toUpperCase();

    days.set(day, [...(days.get(day) ?? []), expense]);
  }

  return [...days.entries()];
}

function ExpenseList({ groupId, members, myId }) {
  const [expenses, setExpenses] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadExpenses() {
      setExpenses(null);
      setError("");

      try {
        const result = await getExpenses(groupId);

        if (!cancelled) {
          setExpenses(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || "Unable to load expenses.");
        }
      }
    }

    loadExpenses();

    return () => {
      cancelled = true;
    };
  }, [groupId, members]);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      {error ? (
        <p className="px-4 py-6 text-sm font-semibold text-danger">{error}</p>
      ) : !expenses ? (
        <Loader label="Loading expenses…" />
      ) : expenses.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-mute">
          No expenses yet. Add the first one with “+ Add expense”.
        </p>
      ) : (
        groupByDay(expenses).map(([day, items]) => (
          <section key={day}>
            <h2 className="border-y border-line bg-canvas/60 px-4 py-1.5 text-[10.5px] font-extrabold tracking-widest text-mute first:border-t-0">
              {day}
            </h2>

            <div className="divide-y divide-line">
              {items.map((expense) => (
                <ExpenseCard
                  key={expense.id}
                  expense={expense}
                  members={members}
                  myId={myId}
                  groupId={groupId}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

function ExpensesTab({ groupId, members, myId }) {
  const location = useLocation();

  const { balance, error: balanceError } = useMyBalance(groupId, myId);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_280px]">
      <div className="flex flex-col gap-3">
        {location.state?.message && (
          <p
            role="status"
            className="rounded-lg bg-mint/30 px-3 py-2 text-sm font-semibold text-success"
          >
            ✓ {location.state.message}
          </p>
        )}

        <FeatureGate feature="expenseHistory">
          <ExpenseList groupId={groupId} members={members} myId={myId} />
        </FeatureGate>
      </div>

      <BalanceCard
        className="order-first md:order-none"
        balance={balance}
        error={balanceError}
        myId={myId}
        groupId={groupId}
      />
    </div>
  );
}

export default function GroupDetails({ tab = "expenses" }) {
  const { groupId } = useParams();

  const { members, myId, isAdmin, reloadGroup } = useOutletContext();

  if (tab === "members") {
    return (
      <GroupMembers
        groupId={groupId}
        members={members}
        myId={myId}
        isAdmin={isAdmin}
        onChanged={reloadGroup}
      />
    );
  }

  return <ExpensesTab groupId={groupId} members={members} myId={myId} />;
}
