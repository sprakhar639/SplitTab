import { isEnabled } from "../../../config/features";
import { Link } from "react-router-dom";
import formatCurrency from "../../../shared/utils/formatCurrency";

export default function BalanceCard({
  balance,
  error,
  myId,
  groupId,
  showSettleLink = true,
  className = "",
}) {
  if (!myId) {
    return (
      <div className={`rounded-xl bg-deep p-5 text-white ${className}`}>
        <p className="text-sm text-white/70">
          We couldn't match you to a member of this group.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`rounded-xl bg-deep p-5 text-red-200 ${className}`}>
        {error}
      </div>
    );
  }

  if (!balance) {
    return (
      <div className={`rounded-xl bg-deep p-5 text-white ${className}`}>
        Loading balance...
      </div>
    );
  }

  const isPayable = balance.status === "PAYABLE";
  const isReceivable = balance.status === "RECEIVABLE";

  return (
    <div
      className={`flex flex-col gap-4 rounded-xl bg-deep p-5 text-white ${className}`}
    >
      {/* Heading */}
      <span className="text-[11px] font-extrabold tracking-widest text-mint">
        YOUR BALANCE
      </span>

      {/* Net balance */}
      <div>
        <p className="text-3xl font-extrabold tabular-nums text-lime">
          {formatCurrency(Math.abs(balance.balance))}
        </p>

        <p
          className={`mt-1 text-sm font-semibold ${
            isPayable
              ? "text-red-300"
              : isReceivable
                ? "text-mint"
                : "text-white/70"
          }`}
        >
          {isPayable
            ? "You need to pay"
            : isReceivable
              ? "You will get back"
              : "Nothing to pay or receive"}
        </p>
      </div>

      {/* Expense summary */}
      <dl className="flex flex-col gap-2 text-sm">
        <div className="flex justify-between text-white/70">
          <dt>You paid for the group</dt>
          <dd className="font-bold text-white">
            {formatCurrency(balance.totalPaid)}
          </dd>
        </div>

        <div className="flex justify-between text-white/70">
          <dt>Your share</dt>
          <dd className="font-bold text-white">
            {formatCurrency(balance.totalShare)}
          </dd>
        </div>

        <div className="flex justify-between text-white/70">
          <dt>You paid back</dt>
          <dd className="font-bold text-white">
            {formatCurrency(balance.settlementsSent)}
          </dd>
        </div>

        <div className="flex justify-between text-white/70">
          <dt>Paid back to you</dt>
          <dd className="font-bold text-white">
            {formatCurrency(balance.settlementsReceived)}
          </dd>
        </div>
      </dl>

      {/* Action */}
      {showSettleLink && isPayable && isEnabled("settleUp") && (
        <Link
          to={`/groups/${groupId}/settle`}
          className="rounded-lg bg-lime px-4 py-2.5 text-center text-sm font-bold text-deep hover:brightness-95"
        >
          Settle up
        </Link>
      )}
    </div>
  );
}
