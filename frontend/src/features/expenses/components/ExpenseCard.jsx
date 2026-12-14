import { Link } from "react-router-dom";

import formatCurrency from "../../../shared/utils/formatCurrency";
import { memberName } from "../../../shared/utils/members";

function myPosition(expense, myId) {
  if (!Array.isArray(expense.splits)) {
    throw new Error(
      `Expense ${expense.id}: splits must be an array. Received: ${typeof expense.splits}`,
    );
  }

  const myShare =
    expense.splits.find((split) => String(split.userId) === String(myId))
      ?.amount ?? 0;

  const paidByMe = String(expense.paidBy.id) === String(myId);

  const balance = (paidByMe ? expense.amount : 0) - myShare;

  if (balance > 0) {
    return {
      label: `You will get back ${formatCurrency(balance)}`,
      tone: "text-success",
    };
  }

  if (balance < 0) {
    return {
      label: `You need to pay ${formatCurrency(Math.abs(balance))}`,
      tone: "text-danger",
    };
  }

  return {
    label: "settled",
    tone: "text-mute",
  };
}

export default function ExpenseCard({
  expense,
  members,
  myId,
  groupId,
  groupName,
}) {
  if (!expense) {
    throw new Error("ExpenseCard received an undefined expense.");
  }

  if (!Array.isArray(members)) {
    throw new Error(`Expense ${expense.id}: members must be an array.`);
  }

  if (!expense.paidBy?.id) {
    throw new Error(`Expense ${expense.id}: paidBy information is missing.`);
  }

  const position = myPosition(expense, myId);
  const title = expense.description || "Expense";

  return (
    <Link
      to={`/groups/${groupId}/expenses/${expense.id}`}
      className="grid grid-cols-[40px_1fr_auto] items-center gap-3 px-4 py-3 transition hover:bg-canvas/60"
    >
      <span className="grid size-10 place-items-center rounded-lg bg-canvas font-extrabold text-deep">
        {title[0].toUpperCase()}
      </span>

      <div className="min-w-0">
        <p className="flex items-center gap-2 truncate font-bold">
          {title}

          {expense.isSample && (
            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-800">
              SAMPLE
            </span>
          )}
        </p>

        <p className="text-xs text-mute">
          {memberName(members, expense.paidBy.id, myId)} paid · split between{" "}
          {expense.splits.length}{" "}
          {expense.splits.length === 1 ? "person" : "people"}
          {groupName && ` · ${groupName}`}
        </p>
      </div>

      <div className="text-right">
        <p className="font-extrabold tabular-nums">
          {formatCurrency(expense.amount)}
        </p>

        <p className={`text-xs ${position.tone}`}>{position.label}</p>
      </div>
    </Link>
  );
}
