import {
  ArrowLeftRight,
  ArrowRight,
  ChevronRight,
  Plus,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { isEnabled } from "../../../config/features";
import { useOverview } from "../../../context/AppDataContext";
import { useAuth } from "../../../context/AuthContext";
import Avatar from "../../../shared/components/Avatar";
import HeroBalance from "../../../shared/components/HeroBalance";
import FeatureGate from "../../../shared/components/FeatureGate";
import Loader from "../../../shared/components/Loader";
import { EmptyState, ErrorNotice } from "../../../shared/components/Notice";
import PageHeader, {
  MobileTopBar,
} from "../../../shared/components/PageHeader";
import PickerModal from "../../../shared/components/PickerModal";
import SearchInput from "../../../shared/components/SearchInput";
import StatTile from "../../../shared/components/StatTile";
import { ActivityTile, GroupTile } from "../../../shared/components/Tiles";
import {
  formatRupees,
  formatSignedRupees,
} from "../../../shared/utils/formatCurrency";
import formatDate, { relativeDay } from "../../../shared/utils/formatDate";
import CreateGroupModal from "../../groups/components/CreateGroupModal";
import {
  buildActivity,
  computeStats,
  greeting,
  groupIconKey,
} from "../../overview/overview.utils";

function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

function balanceTone(amount) {
  if (amount > 0) return "text-leaf";
  if (amount < 0) return "text-rose";

  return "text-ink";
}

function SectionHeader({ title, to, badge }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3 md:mb-2">
      <h2 className="flex items-center gap-2 whitespace-nowrap text-[19px] font-extrabold tracking-tight md:text-[17px]">
        {title}
        {badge != null && (
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[#dff4e4] px-1.5 text-xs font-extrabold text-brand">
            {badge}
          </span>
        )}
      </h2>

      {to && (
        <Link
          to={to}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-bold text-brand"
        >
          View all <ArrowRight className="size-4 md:hidden" />
        </Link>
      )}
    </div>
  );
}

const actionBase =
  "flex h-[76px] min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[14px] font-bold transition active:scale-[0.98] md:h-14 md:flex-row md:gap-3 md:text-[15px] md:text-brand md:!border-[1.5px] md:!border-brand/40";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const myId = user?.id ?? null;

  const { data, error, refresh } = useOverview();

  const [createOpen, setCreateOpen] = useState(false);
  const [pickingGroup, setPickingGroup] = useState(false);
  const [query, setQuery] = useState("");

  const stats = useMemo(
    () => (data && myId ? computeStats(data, myId) : null),
    [data, myId],
  );
  const activity = useMemo(
    () => (data && myId ? buildActivity(data, myId) : []),
    [data, myId],
  );

  const firstName = (user?.name || user?.username || "").split(" ")[0];
  const groups = data?.groups ?? [];

  function handleAddExpense() {
    if (groups.length === 0) {
      setCreateOpen(true);
    } else if (groups.length === 1) {
      navigate(`/groups/${groups[0].id}/expenses/new`);
    } else {
      setPickingGroup(true);
    }
  }

  // Search suggestions: matching groups first, then matching expenses.
  const needle = query.trim().toLowerCase();
  const results = needle
    ? [
        ...groups
          .filter((group) => group.name.toLowerCase().includes(needle))
          .slice(0, 4)
          .map((group) => ({
            key: `g-${group.id}`,
            title: group.name,
            type: "Group",
            to: `/groups/${group.id}`,
          })),
        ...activity
          .filter(
            (item) =>
              item.kind === "expense" &&
              item.title.toLowerCase().includes(needle),
          )
          .slice(0, 5)
          .map((item) => ({
            key: item.id,
            title: item.title,
            type: `Expense · ${item.groupName}`,
            to: `/groups/${item.groupId}/expenses/${item.expenseId}`,
          })),
      ]
    : [];

  // Enter opens the top suggestion.
  function handleSearch() {
    if (results.length > 0) navigate(results[0].to);
  }

  const netCaption =
    stats?.net > 0
      ? "You will get more than you pay"
      : stats?.net < 0
        ? "You need to pay more than you will get"
        : "You're all square";

  return (
    <div className="flex flex-col">
      <MobileTopBar />

      {/* Phone greeting */}
      <div className="mb-3.5 md:hidden">
        <h1 className="text-[27px] font-extrabold leading-tight tracking-tight">
          {greeting()}
          {firstName ? `, ${firstName}` : ""} <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-1 text-[15px] text-mute">
          Here's your expense overview
        </p>
      </div>

      <PageHeader title="Home">
        <FeatureGate feature="dashboardSearch">
        <div
          className="relative w-full min-w-0 max-w-[330px] flex-1"
          onKeyDown={(event) => {
            if (event.key === "Escape") setQuery("");
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setQuery("");
          }}
        >
          <SearchInput
            value={query}
            onChange={setQuery}
            onSubmit={handleSearch}
            placeholder="Search groups, expenses…"
          />

          {needle && data && (
            <div className="st-card absolute inset-x-0 top-full z-50 mt-2 p-2">
              {results.length === 0 ? (
                <p className="px-3 py-2.5 text-sm text-mute">
                  No matches found.
                </p>
              ) : (
                results.map((result) => (
                  <Link
                    key={result.key}
                    to={result.to}
                    className="block rounded-xl px-3 py-2 transition hover:bg-black/[0.04]"
                  >
                    <p className="truncate text-sm font-bold">{result.title}</p>
                    <p className="truncate text-xs text-mute">{result.type}</p>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>
        </FeatureGate>
      </PageHeader>

      {!data ? (
        error ? (
          <ErrorNotice message={error} onRetry={refresh} />
        ) : (
          <Loader label="Loading your overview…" />
        )
      ) : (
        <div className="flex flex-col gap-3 md:-mt-3 md:gap-4">
          {error && <ErrorNotice message={error} onRetry={refresh} />}

          {/* Balance summary */}
          <FeatureGate feature="dashboardBalanceSummary">
          <div className="grid grid-cols-2 gap-3 md:gap-4 @3xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <HeroBalance
              className="col-span-2 @3xl:col-span-1 md:min-h-0 md:!rounded-2xl md:!p-4 md:!px-5 [&>p:nth-of-type(1)]:md:!text-[36px]"
              label={
                <span>
                  Net <span className="md:hidden">b</span>
                  <span className="hidden md:inline">B</span>alance
                </span>
              }
              hint="Money you will get back, minus money you need to pay."
              value={stats.net}
              caption={netCaption}
              captionClassName="md:hidden"
              trend={stats.trend}
            />

            <StatTile
              tone="green"
              label="You will get"
              amount={formatRupees(stats.owedToMe)}
              caption={`from ${plural(stats.owedCount, "person", "people")}`}
            />

            <StatTile
              tone="red"
              label="You need to pay"
              amount={formatRupees(stats.iOwe)}
              caption={`to ${plural(stats.oweCount, "person", "people")}`}
            />
          </div>

          </FeatureGate>

          {/* Quick actions */}
          <FeatureGate feature="dashboardQuickActions">
          <div className="grid grid-flow-col auto-cols-fr gap-2.5 md:gap-4">
            {isEnabled("addExpense") && (
            <button
              type="button"
              onClick={handleAddExpense}
              className={`${actionBase} st-primary md:st-soft`}
            >
              <Plus className="size-6" strokeWidth={1.8} />
              <span className="text-center leading-tight">
                Add
                <br className="@2xl:hidden" /> Expense
              </span>
            </button>
            )}

            {isEnabled("settleUp") && (
            <Link to="/balances" className={`${actionBase} st-card md:st-soft`}>
              <ArrowLeftRight className="size-6 text-brand" strokeWidth={1.8} />
              Settle Up
            </Link>
            )}

            {isEnabled("createGroup") && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className={`${actionBase} st-card md:st-soft`}
            >
              <Users className="size-6 text-brand" strokeWidth={1.8} />
              <span className="text-center leading-tight">
                Create
                <br className="@2xl:hidden" /> Group
              </span>
            </button>
            )}
          </div>

          </FeatureGate>

          <div className="flex flex-col gap-3.5 md:grid md:grid-cols-2 md:gap-4 md:items-stretch @4xl:grid-cols-3">
            {/* Pending payments (phone) / Needs your attention (desktop) */}
            <FeatureGate feature="dashboardPendingPayments">
            <section className="md:st-card md:col-span-2 md:row-start-2 md:p-4 @4xl:col-span-1 @4xl:col-start-3 @4xl:row-start-1">
              <SectionHeader
                title="Pending payments"
                to={stats.attention.length > 0 ? "/balances" : null}
                badge={
                  stats.attention.length > 0 ? stats.attention.length : null
                }
              />

              <div className="st-card divide-y divide-black/[0.06] overflow-hidden md:!rounded-none md:!border-0 md:!bg-transparent md:!shadow-none">
                {stats.attention.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-mute">
                    You're all settled up. Nothing needs your attention.
                  </p>
                ) : (
                  stats.attention.slice(0, 3).map((person) => {
                    const owed = person.net > 0;

                    return (
                      <Link
                        key={person.id}
                        to="/balances"
                        className="flex items-center gap-3 px-4 py-3 transition hover:bg-[#f6fbf7] md:px-1 md:py-2.5"
                      >
                        <span className="md:hidden">
                          <Avatar
                            name={person.name}
                            id={person.id}
                            size="size-11"
                            text="text-[15px]"
                          />
                        </span>
                        <span className="hidden md:block">
                          <Avatar
                            name={person.name}
                            id={person.id}
                            size="size-9"
                          />
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[15px] font-bold md:text-[14px] md:font-semibold">
                            {/* payer → receiver */}
                            <span className="md:hidden">
                              {owed
                                ? `${person.name} owes you`
                                : `You owe ${person.name}`}
                            </span>
                            <span className="hidden md:inline">
                              {owed ? person.name : "You"}
                              <ArrowRight
                                role="img"
                                aria-label="pays"
                                className={`mx-1.5 inline size-4 align-[-3px] ${
                                  owed ? "text-leaf" : "text-rose"
                                }`}
                              />
                              {owed ? "You" : person.name}
                            </span>
                          </p>
                          <p className="truncate text-[13px] text-mute md:text-xs">
                            {person.groups[0]?.group.name}
                          </p>
                        </div>

                        <span
                          className={`text-[17px] font-extrabold tabular-nums md:text-[15px] ${
                            owed ? "text-leaf" : "text-rose"
                          }`}
                        >
                          {formatRupees(Math.abs(person.net))}
                        </span>
                        <ChevronRight className="size-5 text-ink/70 md:hidden" />
                      </Link>
                    );
                  })
                )}
              </div>
            </section>
            </FeatureGate>

            {/* Recent activity */}
            <FeatureGate feature="dashboardRecentActivity">
            <section className="md:st-card md:col-start-1 md:row-start-1 md:p-4">
              <SectionHeader
                title="Recent activity"
                to={activity.length > 0 ? "/activity" : null}
              />

              <div className="st-card divide-y divide-black/[0.06] overflow-hidden md:!rounded-none md:!border-0 md:!bg-transparent md:!shadow-none">
                {activity.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-mute">
                    No activity yet. Add your first expense to get started.
                  </p>
                ) : (
                  activity.slice(0, 4).map((item, index) => {
                    const income =
                      item.kind === "settlement" && item.direction === "in";
                    const outgoing =
                      item.kind === "settlement" && item.direction === "out";

                    return (
                      <Link
                        key={item.id}
                        to={
                          item.kind === "expense"
                            ? `/groups/${item.groupId}/expenses/${item.expenseId}`
                            : "/activity"
                        }
                        className={`items-center gap-3 px-4 py-3 transition hover:bg-[#f6fbf7] md:px-1 md:py-2.5 ${
                          index === 3 ? "hidden md:flex" : "flex"
                        }`}
                      >
                        <ActivityTile
                          kind={item.icon}
                          className="md:!size-10 md:!rounded-xl"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[15px] font-bold">
                            {item.title}
                          </p>
                          <p className="truncate text-[13px] text-mute">
                            {item.kind === "expense"
                              ? `${item.payer} paid · ${item.groupName}`
                              : item.groupName}
                          </p>
                        </div>

                        <div className="text-right">
                          <p
                            className={`text-[16px] font-extrabold tabular-nums ${
                              income ? "text-leaf" : ""
                            }`}
                          >
                            {income ? "+" : outgoing ? "−" : ""}
                            {formatRupees(item.amount)}
                          </p>
                          <p className="text-xs text-mute">
                            {relativeDay(item.createdAt)}
                          </p>
                        </div>

                        <ChevronRight className="size-5 text-ink/70 md:hidden" />
                      </Link>
                    );
                  })
                )}
              </div>
            </section>
            </FeatureGate>

            {/* Your groups */}
            <FeatureGate feature="dashboardGroups">
            <section className="md:st-card md:col-start-2 md:row-start-1 md:p-4">
              <SectionHeader
                title="Your groups"
                to={groups.length > 0 ? "/groups" : null}
              />

              {groups.length === 0 ? (
                <EmptyState
                  title="No groups yet"
                  action={
                    <button
                      type="button"
                      onClick={() => setCreateOpen(true)}
                      className="st-primary mt-2 rounded-full px-5 py-2.5 text-sm font-bold"
                    >
                      Create a group
                    </button>
                  }
                >
                  Create one for your next trip or flat.
                </EmptyState>
              ) : (
                <div className="st-card divide-y divide-black/[0.06] overflow-hidden md:!rounded-none md:!border-0 md:!bg-transparent md:!shadow-none">
                  {groups.slice(0, 3).map((group, index) => {
                    const balance = stats.groupBalances.get(group.id) ?? 0;

                    return (
                      <Link
                        key={group.id}
                        to={`/groups/${group.id}`}
                        className={`items-center gap-3 px-4 py-3 transition hover:bg-[#f6fbf7] md:px-1 md:py-2.5 ${
                          index === 2 ? "hidden md:flex" : "flex"
                        }`}
                      >
                        <GroupTile kind={groupIconKey(group.name)} size="sm" />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[15px] font-bold">
                            {group.name}
                          </p>
                          <p className="text-[13px] text-mute md:text-xs">
                            {plural(group.members.length, "member", "members")}
                          </p>
                        </div>

                        <span
                          className={`text-[16px] font-extrabold tabular-nums md:text-[15px] ${balanceTone(balance)}`}
                        >
                          {formatSignedRupees(balance)}
                        </span>
                        <ChevronRight className="size-5 text-ink/70 md:hidden" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
            </FeatureGate>
          </div>
        </div>
      )}

      <CreateGroupModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(group) => {
          setCreateOpen(false);
          navigate(`/groups/${group.id}/members`);
        }}
      />

      <PickerModal
        open={pickingGroup}
        title="Add an expense to…"
        description="Expenses belong to a group. Pick one."
        items={groups.map((group) => ({
          key: group.id,
          label: group.name,
          sublabel: [
            plural(group.members.length, "member", "members"),
            group.createdAt && formatDate(group.createdAt),
          ]
            .filter(Boolean)
            .join(" · "),
          leading: <GroupTile kind={groupIconKey(group.name)} size="sm" />,
          onClick: () => navigate(`/groups/${group.id}/expenses/new`),
        }))}
        onClose={() => setPickingGroup(false)}
        empty="You aren't in any groups yet."
      />
    </div>
  );
}
