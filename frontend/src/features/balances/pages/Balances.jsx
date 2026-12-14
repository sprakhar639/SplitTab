import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";

import Avatar from "../../../shared/components/Avatar";
import FeatureGate from "../../../shared/components/FeatureGate";
import Loader from "../../../shared/components/Loader";
import formatCurrency from "../../../shared/utils/formatCurrency";
import { memberName } from "../../../shared/utils/members";
import { getExpenses } from "../../expenses/expense.service";
import { getSettlements } from "../../settlements/settlement.service";
import { getMemberNetBalances, getSimplifiedDebts } from "../balance.service";
import BalanceCard from "../components/BalanceCard";
import useMyBalance from "../hooks/useMyBalance";

function GroupBalancesList({ groupId, members, myId }) {
  const [nets, setNets] = useState(null);
  const [history, setHistory] = useState({ expenses: [], settlements: [] });
  const [showWhy, setShowWhy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadBalances() {
      setLoading(true);
      setError("");

      if (members.length === 0) {
        setNets([]);
        setLoading(false);
        return;
      }

      try {
        const [expenses, settlements] = await Promise.all([
          getExpenses(groupId, members),
          getSettlements(groupId),
        ]);

        const calculatedBalances = getMemberNetBalances(
          members,
          expenses,
          settlements,
        );

        if (!cancelled) {
          setNets(calculatedBalances);
          setHistory({ expenses, settlements });
        }
      } catch (err) {
        if (!cancelled) {
          setNets(null);
          setError(err?.message || "Unable to calculate group balances.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBalances();

    return () => {
      cancelled = true;
    };
  }, [groupId, members, retryCount]);

  const rows = getSimplifiedDebts(nets ?? []);
  const largest = Math.max(1, ...rows.map((item) => item.amount));

  // "Why this amount?": only the current user's own expenses and payments.
  const lines = [];

  for (const expense of history.expenses) {
    const paid = expense.paidBy.id === myId ? expense.amount : 0;
    const share =
      expense.splits.find((split) => split.userId === myId)?.amount ?? 0;

    if (paid || share) {
      lines.push({
        key: `e-${expense.id}`,
        label: expense.description || "Expense",
        paid,
        share,
        result: paid - share,
      });
    }
  }

  for (const payment of history.settlements) {
    const sent = payment.fromUserId === myId;
    if (!sent && payment.toUserId !== myId) continue;

    const other = memberName(
      members,
      sent ? payment.toUserId : payment.fromUserId,
      myId,
    );

    lines.push({
      key: `s-${payment.id}`,
      label: sent ? `You paid ${other}` : `${other} paid you`,
      result: sent ? payment.amount : -payment.amount,
    });
  }

  const total = lines.reduce((sum, line) => sum + line.result, 0);
  const signed = (value) =>
    `${value < -0.004 ? "−" : value > 0.004 ? "+" : ""}${formatCurrency(Math.abs(value))}`;

  return (
    <div className="rounded-xl border border-line bg-white">
      <div className="border-b border-line px-4 py-3">
        <h2 className="font-extrabold">Who pays whom</h2>
        <p className="text-xs text-mute">
          We combine debts so you make fewer payments.
        </p>
      </div>

      {loading ? (
        <Loader label="Working out balances…" />
      ) : error ? (
        <div className="flex flex-col gap-3 px-4 py-5">
          <p className="text-sm font-semibold text-danger">{error}</p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="self-start text-xs font-bold text-deep hover:underline"
          >
            Try again
          </button>
        </div>
      ) : !nets ? (
        <p className="px-4 py-6 text-center text-sm text-mute">
          Unable to load balances.
        </p>
      ) : rows.length === 0 ? (
        <p className="px-4 py-6 text-center text-sm text-mute">
          Everyone is settled up.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map(({ from, to, amount }) => {
            const fromName = memberName(members, from, myId);
            const toName = memberName(members, to, myId);

            // Red when you pay, green otherwise.
            const paying = from === myId;

            return (
              <li
                key={`${from}-${to}`}
                className="grid grid-cols-[32px_1fr_auto] items-center gap-3 px-4 py-3"
              >
                <Avatar name={fromName} id={from} />

                <div className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold">
                    {fromName}
                    <ArrowRight
                      role="img"
                      aria-label="pays"
                      className={`mx-1.5 inline size-4 align-[-3px] ${
                        paying ? "text-danger" : "text-success"
                      }`}
                    />
                    {toName}
                  </span>

                  <span className="h-1.5 overflow-hidden rounded-full bg-canvas">
                    <span
                      className={`block h-full rounded-full ${
                        paying ? "bg-danger" : "bg-success"
                      }`}
                      style={{ width: `${(amount / largest) * 100}%` }}
                    />
                  </span>
                </div>

                <span
                  className={`text-right text-sm font-bold tabular-nums ${
                    paying ? "text-danger" : "text-success"
                  }`}
                >
                  {formatCurrency(amount)}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {!loading && !error && lines.length > 0 && (
        <div className="border-t border-line px-4 py-3">
          <button
            type="button"
            aria-expanded={showWhy}
            onClick={() => setShowWhy((prev) => !prev)}
            className="text-sm font-bold text-brand hover:underline"
          >
            {showWhy ? "Hide my calculation" : "Why this amount?"}
          </button>

          {showWhy && (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead className="text-xs text-mute">
                  <tr>
                    <th className="py-1 text-left font-semibold">Expense</th>
                    <th className="text-right font-semibold">You paid</th>
                    <th className="text-right font-semibold">Your share</th>
                    <th className="text-right font-semibold">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {lines.map((line) => (
                    <tr key={line.key}>
                      <td className="py-1.5">{line.label}</td>
                      <td className="text-right">
                        {line.paid === undefined
                          ? ""
                          : formatCurrency(line.paid)}
                      </td>
                      <td className="text-right">
                        {line.share === undefined
                          ? ""
                          : formatCurrency(line.share)}
                      </td>
                      <td className="text-right font-bold">
                        {signed(line.result)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <p className="mt-2 text-sm font-bold">
                {total < -0.004
                  ? `In total, you need to pay ${formatCurrency(-total)}.`
                  : total > 0.004
                    ? `In total, you will get back ${formatCurrency(total)}.`
                    : "You're settled up in this group."}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Balances() {
  const { groupId } = useParams();
  const { members, myId } = useOutletContext();

  const { balance, error: balanceError } = useMyBalance(groupId, myId);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_280px]">
      <div className="flex flex-col gap-3">
        <FeatureGate feature="groupBalances">
          <GroupBalancesList groupId={groupId} members={members} myId={myId} />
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
