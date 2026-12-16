import { isEnabled, settlePath } from "../../../config/features";
import { ChevronRight, ListFilter, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import FeatureGate from "../../../shared/components/FeatureGate";
import { useOverview } from "../../../context/AppDataContext";
import { useAuth } from "../../../context/AuthContext";
import FilterChips from "../../../shared/components/FilterChips";
import GlassSelect from "../../../shared/components/GlassSelect";
import Loader from "../../../shared/components/Loader";
import { EmptyState, ErrorNotice } from "../../../shared/components/Notice";
import PageHeader, {
  MobileTopBar,
} from "../../../shared/components/PageHeader";
import SearchInput from "../../../shared/components/SearchInput";
import { ActivityTile } from "../../../shared/components/Tiles";
import { formatRupees } from "../../../shared/utils/formatCurrency";
import {
  dayKey,
  longDate,
  relativeDay,
} from "../../../shared/utils/formatDate";
import { buildActivity } from "../../overview/overview.utils";

const TYPES = [
  { key: "all", label: "All" },
  { key: "expense", label: "Expenses" },
  { key: "settlement", label: "Settlements" },
];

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

function rangeStart(range) {
  const now = new Date();

  if (range === "month") return new Date(now.getFullYear(), now.getMonth(), 1);
  if (range) return new Date(now.getTime() - Number(range) * 86400000);

  return null;
}

function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

function sectionTitle(value) {
  const day = relativeDay(value);

  return day === "Today" || day === "Yesterday"
    ? `${day} · ${longDate(value)}`
    : longDate(value);
}

export default function Expenses() {
  const { user } = useAuth();
  const myId = user?.id ?? null;
  const [searchParams, setSearchParams] = useSearchParams();

  const { data, error, refresh } = useOverview();
  const [showFilters, setShowFilters] = useState(false);

  const q = searchParams.get("q") ?? "";
  const type = searchParams.get("type") ?? "all";
  const group = searchParams.get("group") ?? "";
  const involvement = searchParams.get("involvement") ?? "";
  const range = searchParams.get("range") ?? "";

  function setParam(key, value, fallback = "") {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);

        if (value === fallback) next.delete(key);
        else next.set(key, value);

        return next;
      },
      { replace: true },
    );
  }

  function clearFilters() {
    // Stay on the current tab.
    setSearchParams(type === "all" ? {} : { type }, { replace: true });
  }

  const feed = useMemo(
    () => (data && myId ? buildActivity(data, myId) : []),
    [data, myId],
  );

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const start = rangeStart(range);

    return feed
      .filter((item) => type === "all" || item.kind === type)
      .filter((item) => !group || String(item.groupId) === group)
      .filter((item) => !involvement || item.involved === involvement)
      .filter((item) => !start || new Date(item.createdAt) >= start)
      .filter(
        (item) =>
          !needle ||
          item.title.toLowerCase().includes(needle) ||
          item.groupName.toLowerCase().includes(needle),
      );
  }, [feed, q, type, group, involvement, range]);

  const totals = useMemo(
    () =>
      visible.reduce(
        (sum, item) => {
          if (item.kind === "expense") {
            sum.total += item.amount;
            sum.share += item.share;
          }

          return sum;
        },
        { total: 0, share: 0 },
      ),
    [visible],
  );

  const sections = useMemo(() => {
    const map = new Map();

    for (const item of visible) {
      const key = dayKey(item.createdAt);
      const entry = map.get(key) ?? {
        title: sectionTitle(item.createdAt),
        items: [],
      };

      entry.items.push(item);
      map.set(key, entry);
    }

    return [...map.values()];
  }, [visible]);

  // The All / Expenses / Settlements tabs are views, not filters.
  const hasFilters = Boolean(q || group || involvement || range);
  const activeFilterCount = [group, involvement, range].filter(Boolean).length;

  const filterToggle = (
    <button
      type="button"
      onClick={() => setShowFilters((value) => !value)}
      aria-expanded={showFilters}
      className="st-primary relative inline-flex h-12 shrink-0 items-center gap-2 rounded-2xl px-5 text-[15px] font-bold"
    >
      <ListFilter className="size-5" />
      Filter
      {activeFilterCount > 0 && (
        <span className="grid size-5 place-items-center rounded-full bg-white text-[11px] font-extrabold text-brand">
          {activeFilterCount}
        </span>
      )}
    </button>
  );

  return (
    <div className="flex flex-col">
      <MobileTopBar />

      <div className="mb-4 md:hidden">
        <h1 className="text-[34px] font-extrabold leading-none tracking-tight">
          Activity
        </h1>
        <p className="mt-2 text-[14.5px] text-mute">
          All your expenses and settlements in one place
        </p>
      </div>

      <PageHeader
        title="Activity"
        subtitle="All your expenses and settlements."
      >
        {isEnabled("activitySearch") && (
          <SearchInput
            value={q}
            onChange={(value) => setParam("q", value)}
            placeholder="Search transactions…"
            className="w-[300px] max-w-[30vw]"
          />
        )}
        {isEnabled("activityFilters") && filterToggle}
      </PageHeader>

      {/* Phone search + filter */}
      <div className="mb-4 flex items-center gap-3 md:hidden">
        {isEnabled("activitySearch") && (
          <SearchInput
            value={q}
            onChange={(value) => setParam("q", value)}
            placeholder="Search transactions…"
            className="min-w-0 flex-1"
          />
        )}
        {isEnabled("activityFilters") && filterToggle}
      </div>

      {showFilters && isEnabled("activityFilters") && (
        <div className="st-card mb-4 grid gap-4 p-4 sm:grid-cols-3">
          {[
            {
              id: "activity-group",
              label: "Group",
              value: group,
              key: "group",
              options: [
                { value: "", label: "All groups" },
                ...(data?.groups ?? []).map((item) => ({
                  value: String(item.id),
                  label: item.name,
                })),
              ],
            },
            {
              id: "activity-involvement",
              label: "Your involvement",
              value: involvement,
              key: "involvement",
              options: INVOLVEMENT,
            },
            {
              id: "activity-range",
              label: "Date range",
              value: range,
              key: "range",
              options: RANGES,
            },
          ].map((field) => (
            <div key={field.id} className="flex flex-col gap-2">
              <label htmlFor={field.id} className="text-xs font-bold">
                {field.label}
              </label>
              <GlassSelect
                id={field.id}
                ariaLabel={field.label}
                value={field.value}
                onChange={(value) => setParam(field.key, value)}
                options={field.options}
              />
            </div>
          ))}
        </div>
      )}

      {/* Totals */}
      <FeatureGate feature="activityTotals">
      <div className="st-tile-green mb-5 grid grid-cols-2 divide-x divide-brand/10 p-1">
        <div className="px-5 py-4">
          <p className="text-[14px] font-medium text-ink/80">Total expenses</p>
          <p className="mt-1 text-[28px] font-extrabold tracking-tight text-brand">
            {formatRupees(totals.total)}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-[14px] font-medium text-ink/80">Your share</p>
          <p className="mt-1 text-[28px] font-extrabold tracking-tight text-brand">
            {formatRupees(totals.share)}
          </p>
        </div>
      </div>
      </FeatureGate>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <FeatureGate feature="activityTypeChips">
          <FilterChips
            items={TYPES}
            value={type}
            onChange={(value) => setParam("type", value, "all")}
          />
        </FeatureGate>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline"
          >
            <X className="size-4" /> Clear filters
          </button>
        )}
      </div>

      {!data ? (
        error ? (
          <ErrorNotice message={error} onRetry={refresh} />
        ) : (
          <Loader label="Loading activity…" />
        )
      ) : (
        <div className="flex flex-col gap-5">
          {error && <ErrorNotice message={error} onRetry={refresh} />}

          {sections.length === 0 ? (
            <EmptyState
              title={
                hasFilters
                  ? "Nothing matches"
                  : type === "all"
                    ? "No activity yet"
                    : "Nothing here yet"
              }
            >
              {hasFilters
                ? "Try a different search or clear the filters."
                : "Expenses and settlements will show up here."}
            </EmptyState>
          ) : (
            sections.map((section) => (
              <section key={section.title}>
                <h2 className="mb-2 px-1 text-[15px] font-semibold text-ink/80">
                  {section.title}
                </h2>

                <ul className="st-card divide-y divide-black/[0.06] overflow-hidden">
                  {section.items.map((item) => {
                    const income =
                      item.kind === "settlement" && item.direction === "in";
                    const subtitle =
                      item.kind === "expense"
                        ? `${item.groupName} • Paid by ${item.paidByMe ? "You" : item.payer}`
                        : `${item.groupName} • ${
                            item.direction === "in"
                              ? "Received by You"
                              : item.direction === "out"
                                ? "Paid by You"
                                : `${plural(1, "payment", "payments")}`
                          }`;

                    return (
                      <li key={item.id}>
                        <Link
                          to={
                            item.kind === "expense"
                              ? `/groups/${item.groupId}/expenses/${item.expenseId}`
                              : settlePath(item.groupId)
                          }
                          className="flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-[#f6fbf7]"
                        >
                          <ActivityTile kind={item.icon} size="md" />

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[16px] font-extrabold tracking-tight">
                              {item.title}
                            </p>
                            <p className="truncate text-[13px] text-mute">
                              {subtitle}
                            </p>
                          </div>

                          <span
                            className={`text-[17px] font-extrabold tabular-nums ${
                              income
                                ? "text-leaf"
                                : item.paidByMe
                                  ? "text-leaf"
                                  : ""
                            }`}
                          >
                            {income ? "+" : ""}
                            {formatRupees(item.amount)}
                          </span>
                          <ChevronRight className="size-5 text-ink/70" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}
        </div>
      )}
    </div>
  );
}
