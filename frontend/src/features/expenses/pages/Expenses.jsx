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
  "rounded-xl border border-white/80 bg-white/60 px-3 py-2.5 text-sm text-ink shadow-sm outline-none backdrop-blur-md transition-all duration-200 hover:bg-white/80 focus:border-deep/30 focus:bg-white focus:ring-2 focus:ring-mint/30";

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
      <p className="rounded-xl border border-red-200/70 bg-red-50/70 px-4 py-3 text-sm font-semibold text-danger shadow-sm backdrop-blur-md">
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
    <div className="flex flex-col gap-6">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Expenses</h1>
        <p className="text-sm text-mute">Every expense across your groups</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/60 p-5 shadow-[0_8px_32px_rgba(15,45,35,0.05)] backdrop-blur-xl">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-2 sm:col-span-2 lg:col-span-1">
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

          <div className="flex flex-col gap-2">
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

          <div className="flex flex-col gap-2">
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

          <div className="flex flex-col gap-2">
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
            className="self-start text-xs font-bold text-deep transition hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/80 bg-white/65 p-5 shadow-[0_8px_28px_rgba(15,45,35,0.05)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
          <p className="text-xs font-bold text-mute">Total expenses</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums">
            {formatCurrency(totals.amount)}
          </p>
        </div>

        <div className="rounded-2xl border border-white/80 bg-white/65 p-5 shadow-[0_8px_28px_rgba(15,45,35,0.05)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
          <p className="text-xs font-bold text-mute">You lent</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-success">
            {formatCurrency(totals.lent)}
          </p>
        </div>

        <div className="rounded-2xl border border-white/80 bg-white/65 p-5 shadow-[0_8px_28px_rgba(15,45,35,0.05)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
          <p className="text-xs font-bold text-mute">Your share</p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-danger">
            {formatCurrency(totals.owe)}
          </p>
        </div>
      </div>

      {/* Expense count and sorting */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold">
          {visible.length} {visible.length === 1 ? "expense" : "expenses"}
        </p>

        <div className="flex flex-wrap items-center gap-2">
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

      {/* Expense groups */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white/40 p-10 text-center backdrop-blur-md">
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
        <div className="flex flex-col gap-5">
          {[...sections.entries()].map(([title, expenses]) => {
            const sectionTotal = expenses.reduce(
              (total, expense) => total + expense.amount,
              0,
            );

            return (
              <section
                key={title}
                className="overflow-hidden rounded-2xl border border-white/80 bg-white/60 shadow-[0_8px_32px_rgba(15,45,35,0.06)] backdrop-blur-2xl transition-all duration-300 hover:shadow-[0_12px_40px_rgba(15,45,35,0.10)]"
              >
                <div className="flex items-center justify-between gap-3 border-b border-white/80 bg-white/45 px-5 py-4 backdrop-blur-md">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-mute">
                    {filters.groupBy !== "none" ? title : "All expenses"} ·{" "}
                    {expenses.length}
                  </h2>

                  <span className="text-xs font-extrabold tabular-nums text-mute">
                    {formatCurrency(sectionTotal)}
                  </span>
                </div>

                <div className="divide-y divide-line/70">
                  {expenses.map((expense) => (
                    <div
                      key={expense.id}
                      className="transition-colors duration-200 hover:bg-white/65"
                    >
                      <ExpenseCard
                        expense={expense}
                        members={expense.members}
                        myId={myId}
                        groupId={expense.group.id}
                        groupName={expense.group.name}
                      />
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
