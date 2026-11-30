import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useAuth } from "../../../context/AuthContext";
import Loader from "../../../shared/components/Loader";
import formatCurrency from "../../../shared/utils/formatCurrency";
import formatDate from "../../../shared/utils/formatDate";
import { memberName } from "../../../shared/utils/members";
import ExpenseCard from "../components/ExpenseCard";
import { getAllExpenses } from "../expense.service";

const INVOLVEMENT = [
  { value: "", label: "Everything" },
  { value: "paid", label: "You paid" },
  { value: "owe", label: "You owe" },
  { value: "none", label: "Not involved" },
];

const RANGES = [
  { value: "", label: "All time" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "month", label: "This month" },
];

const GROUP_BY = [
  { value: "date", label: "Date" },
  { value: "group", label: "Group" },
  { value: "payer", label: "Paid by" },
  { value: "none", label: "None" },
];

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "amount", label: "Highest amount" },
];

const DEFAULTS = {
  q: "",
  group: "",
  involvement: "",
  range: "",
  groupBy: "date",
  sort: "newest",
};

const selectClass =
  "rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-deep";

function sameId(a, b) {
  return a != null && b != null && String(a) === String(b);
}

function myShare(expense, myId) {
  return (
    expense.splits.find((split) => sameId(split.userId, myId))?.amount ?? 0
  );
}

function involvementOf(expense, myId) {
  if (sameId(expense.paidBy.id, myId)) return "paid";
  return myShare(expense, myId) > 0 ? "owe" : "none";
}

function rangeStart(range) {
  const now = new Date();

  if (range === "month") {
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }

  if (range) {
    return new Date(now.getTime() - Number(range) * 24 * 60 * 60 * 1000);
  }

  return null;
}

function sectionKey(expense, groupBy, myId) {
  if (groupBy === "group") return expense.group.name;

  if (groupBy === "payer") {
    return memberName(expense.members, expense.paidBy.id, myId);
  }

  if (groupBy === "date") {
    return formatDate(expense.createdAt, { weekday: "short" });
  }

  return "All expenses";
}

export default function Expenses() {
  const { user } = useAuth();
  const myId = user?.id ?? null;
  const [searchParams, setSearchParams] = useSearchParams();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const filters = Object.fromEntries(
    Object.entries(DEFAULTS).map(([key, fallback]) => [
      key,
      searchParams.get(key) ?? fallback,
    ]),
  );

  const hasFilters = ["q", "group", "involvement", "range"].some(
    (key) => filters[key],
  );

  useEffect(() => {
    let cancelled = false;

    async function loadExpenses() {
      setError("");

      try {
        const result = await getAllExpenses();

        if (!cancelled) {
          setData(result);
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
  }, []);

  function setFilter(key, value) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);

        if (value === DEFAULTS[key]) {
          next.delete(key);
        } else {
          next.set(key, value);
        }

        return next;
      },
      { replace: true },
    );
  }

  function clearFilters() {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);

        ["q", "group", "involvement", "range"].forEach((key) => {
          next.delete(key);
        });

        return next;
      },
      { replace: true },
    );
  }

  if (error) {
    return (
      <p className="cursor-default select-none rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-danger">
        {error}
      </p>
    );
  }

  if (!data) {
    return <Loader label="Loading expenses…" />;
  }

  const query = filters.q.trim().toLowerCase();
  const start = rangeStart(filters.range);

  const visible = data.expenses
    .filter(
      (expense) => !filters.group || String(expense.group.id) === filters.group,
    )
    .filter(
      (expense) =>
        !query || (expense.description ?? "").toLowerCase().includes(query),
    )
    .filter(
      (expense) =>
        !filters.involvement ||
        involvementOf(expense, myId) === filters.involvement,
    )
    .filter((expense) => !start || new Date(expense.createdAt) >= start)
    .sort((a, b) => {
      if (filters.sort === "amount") {
        return b.amount - a.amount;
      }

      const diff = new Date(b.createdAt) - new Date(a.createdAt);

      return filters.sort === "oldest" ? -diff : diff;
    });

  const sections = new Map();

  for (const expense of visible) {
    const key = sectionKey(expense, filters.groupBy, myId);

    sections.set(key, [...(sections.get(key) ?? []), expense]);
  }

  const totals = visible.reduce(
    (sum, expense) => {
      const share = myShare(expense, myId);
      const paidById = expense.paidBy.id;

      sum.amount += expense.amount;

      if (sameId(paidById, myId)) {
        sum.lent += expense.amount - share;
      } else {
        sum.owe += share;
      }

      return sum;
    },
    { amount: 0, lent: 0, owe: 0 },
  );

  return (
    <div className="cursor-default select-none flex flex-col gap-6">
      <div>
        <h1 className="cursor-default select-none text-2xl font-extrabold tracking-tight">
          Expenses
        </h1>
        <p className="text-sm text-mute">Every expense across your groups</p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1">
            <label htmlFor="expense-search" className="text-xs font-bold">
              Search
            </label>
            <input
              id="expense-search"
              type="search"
              value={filters.q}
              onChange={(e) => setFilter("q", e.target.value)}
              placeholder="Dinner, hotel…"
              className={selectClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="expense-group" className="text-xs font-bold">
              Group
            </label>
            <select
              id="expense-group"
              value={filters.group}
              onChange={(e) => setFilter("group", e.target.value)}
              className={selectClass}
            >
              <option value="">All groups</option>
              {data.groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="expense-involvement" className="text-xs font-bold">
              Your involvement
            </label>
            <select
              id="expense-involvement"
              value={filters.involvement}
              onChange={(e) => setFilter("involvement", e.target.value)}
              className={selectClass}
            >
              {INVOLVEMENT.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="expense-range" className="text-xs font-bold">
              Date range
            </label>
            <select
              id="expense-range"
              value={filters.range}
              onChange={(e) => setFilter("range", e.target.value)}
              className={selectClass}
            >
              {RANGES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="self-start text-xs font-bold text-deep hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-xs font-bold text-mute">Total expenses</p>
          <p className="mt-1 text-xl font-extrabold tabular-nums">
            {formatCurrency(totals.amount)}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-xs font-bold text-mute">You lent</p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-success">
            {formatCurrency(totals.lent)}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-xs font-bold text-mute">Your share</p>
          <p className="mt-1 text-xl font-extrabold tabular-nums text-danger">
            {formatCurrency(totals.owe)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold">
          {visible.length} {visible.length === 1 ? "expense" : "expenses"}
        </p>

        <div className="flex items-center gap-2">
          <label htmlFor="expense-group-by" className="text-xs font-semibold">
            Group by
          </label>
          <select
            id="expense-group-by"
            value={filters.groupBy}
            onChange={(e) => setFilter("groupBy", e.target.value)}
            className={selectClass}
          >
            {GROUP_BY.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <label htmlFor="expense-sort" className="text-xs font-semibold">
            Sort
          </label>
          <select
            id="expense-sort"
            value={filters.sort}
            onChange={(e) => setFilter("sort", e.target.value)}
            className={selectClass}
          >
            {SORTS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-line p-8 text-center">
          <p className="text-sm font-semibold text-mute">No expenses found.</p>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-2 text-xs font-bold text-deep hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {[...sections.entries()].map(([title, expenses]) => (
            <section key={title} className="flex flex-col gap-3">
              {filters.groupBy !== "none" && (
                <h2 className="text-sm font-extrabold text-ink">{title}</h2>
              )}

              <div className="grid gap-3">
                {expenses.map((expense) => (
                  <ExpenseCard
                    key={expense.id}
                    expense={expense}
                    members={expense.members}
                    myId={myId}
                    groupId={expense.group.id}
                    groupName={expense.group.name}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
