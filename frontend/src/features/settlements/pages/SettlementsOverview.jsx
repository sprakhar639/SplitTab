import { Bell, ChevronDown, Send } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { isFeatureReady, settlePath } from "../../../config/features";
import { useOverview } from "../../../context/AppDataContext";
import { useAuth } from "../../../context/AuthContext";
import Avatar from "../../../shared/components/Avatar";
import FilterChips from "../../../shared/components/FilterChips";
import HeroBalance from "../../../shared/components/HeroBalance";
import KebabMenu from "../../../shared/components/KebabMenu";
import Loader from "../../../shared/components/Loader";
import {
  EmptyState,
  ErrorNotice,
  SuccessNotice,
} from "../../../shared/components/Notice";
import PageHeader, {
  MobileTopBar,
} from "../../../shared/components/PageHeader";
import PickerModal from "../../../shared/components/PickerModal";
import SearchInput from "../../../shared/components/SearchInput";
import StatTile from "../../../shared/components/StatTile";
import formatCurrency, {
  formatRupees,
} from "../../../shared/utils/formatCurrency";
import { computeStats } from "../../overview/overview.utils";
import SettleUpModal from "../components/SettleUpModal";
import { sendPaymentReminder } from "../settlement.service";

const FILTERS = [
  { key: "all", label: "All", phone: "Everyone", match: () => true },
  { key: "owed", label: "You'll get", match: (person) => person.net > 0 },
  { key: "owe", label: "You'll pay", match: (person) => person.net < 0 },
  { key: "settled", label: "Settled", match: (person) => person.net === 0 },
];

function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

function PersonRow({
  person,
  expanded,
  busy,
  canRemind,
  onToggle,
  onSettle,
  onRemind,
}) {
  const owed = person.net > 0;
  const owe = person.net < 0;
  const groupCount = person.groups.length;

  const tone = owed ? "text-leaf" : owe ? "text-rose" : "text-ink";
  const panelId = `person-${person.id}-groups`;

  return (
    <li className="st-card md:rounded-none md:border-0 md:bg-transparent md:shadow-none">
      <div className="flex items-center gap-2 pr-2 md:pr-3">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="flex min-w-0 flex-1 items-center gap-3 px-3 py-3 text-left md:gap-3.5 md:px-4 md:py-3.5"
        >
          <Avatar
            name={person.name}
            id={person.id}
            size="size-11 md:size-[52px]"
            text="text-[16px] md:text-[17px]"
          />

          <span className="min-w-0 flex-1">
            <span className="block truncate text-[17px] font-extrabold tracking-tight md:text-[15px]">
              {person.name}
            </span>
            <span className="block truncate text-[13.5px] text-mute md:text-[12.5px]">
              <span className="md:hidden">
                {owed ? "Will pay you" : owe ? "You need to pay" : "Settled"} ·{" "}
                {plural(groupCount, "group", "groups")}
              </span>
              <span className="hidden md:inline">
                {owed ? "Will pay you" : owe ? "You need to pay" : "Settled"}
              </span>
            </span>
          </span>

          <span
            className={`text-[17px] font-extrabold tabular-nums md:text-[17px] ${tone}`}
          >
            <span className="md:hidden">{owed ? "+" : owe ? "−" : ""}</span>
            {formatRupees(Math.abs(person.net))}
          </span>

          <ChevronDown
            className={`hidden size-5 text-ink/70 transition md:block ${expanded ? "rotate-180" : "-rotate-90"}`}
          />
        </button>

        {(owe || (owed && canRemind)) && (
          <button
            type="button"
            disabled={busy}
            onClick={owe ? onSettle : onRemind}
            className={`h-9 shrink-0 rounded-full px-3 text-[13.5px] font-bold transition active:scale-95 disabled:opacity-60 md:hidden ${
              owe ? "st-primary" : "st-soft text-brand"
            }`}
          >
            {owe ? "Settle" : busy ? "Sending…" : "Remind"}
          </button>
        )}

        <KebabMenu
          className="md:hidden"
          label={`Options for ${person.name}`}
          items={[
            {
              label: expanded ? "Hide groups" : "View groups",
              onClick: onToggle,
            },
            ...(owe ? [{ label: "Settle up", onClick: onSettle }] : []),
            ...(owed && canRemind
              ? [{ label: "Send reminder", onClick: onRemind }]
              : []),
          ]}
        />
      </div>

      {expanded && (
        <div
          id={panelId}
          className="border-t border-black/[0.06] px-4 pb-4 pt-3"
        >
          <p className="mb-2 text-[11px] font-extrabold tracking-widest text-mute uppercase">
            By group
          </p>

          {person.groups.length === 0 ? (
            <p className="text-sm text-mute">No shared groups.</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {person.groups.map(({ group, amount }) => (
                <li
                  key={group.id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <Link
                    to={settlePath(group.id)}
                    className="truncate font-semibold hover:text-brand hover:underline"
                  >
                    {group.name}
                  </Link>
                  <span
                    className={`font-bold tabular-nums ${
                      amount > 0
                        ? "text-leaf"
                        : amount < 0
                          ? "text-rose"
                          : "text-mute"
                    }`}
                  >
                    {amount > 0
                      ? `will pay you ${formatCurrency(amount)}`
                      : amount < 0
                        ? `you need to pay ${formatCurrency(-amount)}`
                        : "settled"}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {(owe || (owed && canRemind)) && (
            <div className="mt-3 hidden gap-2 md:flex">
              {owe && (
                <button
                  type="button"
                  onClick={onSettle}
                  className="st-primary h-10 rounded-full px-5 text-sm font-bold"
                >
                  Settle up
                </button>
              )}
              {owed && canRemind && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onRemind}
                  className="st-soft h-10 rounded-full px-5 text-sm font-bold text-brand disabled:opacity-60"
                >
                  {busy ? "Sending…" : "Send reminder"}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </li>
  );
}

export default function SettlementsOverview() {
  const { user } = useAuth();
  const myId = user?.id ?? null;
  const canRemind = isFeatureReady("paymentReminders");

  const { data, error, refresh } = useOverview();

  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(() => new Set());
  const [settling, setSettling] = useState(null);
  const [reminding, setReminding] = useState(null);
  const [picker, setPicker] = useState(null); // "settle" | "remind" | null
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");

  const stats = useMemo(
    () => (data && myId ? computeStats(data, myId) : null),
    [data, myId],
  );

  function toggle(id) {
    setExpanded((prev) => {
      const next = new Set(prev);

      if (next.has(id)) next.delete(id);
      else next.add(id);

      return next;
    });
  }

  async function handleRemind(person) {
    if (reminding !== null) return;

    setReminding(person.id);
    setNotice("");
    setActionError("");
    setPicker(null);

    try {
      await sendPaymentReminder(person.id, person.net);
      setNotice(
        `Reminder sent to ${person.name} for ${formatCurrency(person.net)}`,
      );
    } catch (err) {
      setActionError(err?.message || "Unable to send payment reminder.");
    } finally {
      setReminding(null);
    }
  }

  function startSettle() {
    setNotice("");
    setActionError("");

    const owing = stats.people.filter((person) => person.net < 0);

    if (owing.length === 0)
      setNotice("You don't need to pay anyone right now.");
    else if (owing.length === 1) setSettling(owing[0]);
    else setPicker("settle");
  }

  function startRemind() {
    setNotice("");
    setActionError("");

    const owedPeople = stats.people.filter((person) => person.net > 0);

    if (owedPeople.length === 0)
      setNotice("Nobody needs to pay you right now.");
    else if (owedPeople.length === 1) handleRemind(owedPeople[0]);
    else setPicker("remind");
  }

  function handleRecorded(message) {
    setSettling(null);
    setNotice(message);
    setActionError("");
    refresh();
  }

  if (!myId) {
    return (
      <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
        We couldn't work out which member you are. Log out and log in with your
        email address.
      </p>
    );
  }

  const q = query.trim().toLowerCase();
  const active = FILTERS.find((item) => item.key === filter);

  const visible = (stats?.people ?? [])
    .filter(active.match)
    .filter(
      (person) =>
        !q ||
        person.name?.toLowerCase().includes(q) ||
        person.email?.toLowerCase().includes(q),
    );

  const chips = FILTERS.map((item) => ({
    key: item.key,
    label: (
      <>
        {item.phone ? (
          <>
            <span className="md:hidden">{item.phone}</span>
            <span className="hidden md:inline">{item.label}</span>
          </>
        ) : (
          item.label
        )}{" "}
        ({(stats?.people ?? []).filter(item.match).length})
      </>
    ),
  }));

  const netCaption =
    stats?.net > 0
      ? `You'll get back ${formatRupees(stats.net)} more than you pay.`
      : stats?.net < 0
        ? `You need to pay ${formatRupees(-stats.net)} more than you will get.`
        : "You're all square.";

  return (
    <div className="flex flex-col">
      <MobileTopBar />

      <div className="mb-5 md:hidden">
        <h1 className="text-[34px] font-extrabold leading-none tracking-tight">
          Balances
        </h1>
        <p className="mt-2 text-[14.5px] text-mute">
          See who owes whom and settle up easily.
        </p>
      </div>

      <PageHeader
        title="Balances"
        subtitle="Settle up and keep everything clear."
      />

      {!stats ? (
        error ? (
          <ErrorNotice message={error} onRetry={refresh} />
        ) : (
          <Loader label="Working out who owes whom…" />
        )
      ) : (
        <div className="flex flex-col gap-4">
          {error && <ErrorNotice message={error} onRetry={refresh} />}
          {notice && <SuccessNotice>{notice}</SuccessNotice>}
          {actionError && <ErrorNotice message={actionError} />}

          <div className="flex flex-col gap-4 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-start md:gap-x-6">
            {/* Summary + actions */}
            <div className="flex flex-col gap-4 md:col-start-1 md:row-start-2">
              <HeroBalance
                variant="coins"
                label="Your net balance"
                hint="Money you will get back, minus money you need to pay."
                value={stats.net}
                caption={netCaption}
                captionClassName="md:hidden"
                className="md:min-h-[180px]"
              />

              <div className="grid grid-cols-2 gap-3 md:hidden">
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

              <div
                className={`grid gap-3 md:gap-4 ${canRemind ? "grid-cols-2" : "grid-cols-1"}`}
              >
                <button
                  type="button"
                  onClick={startSettle}
                  className="st-primary flex h-14 items-center justify-center gap-2.5 rounded-2xl text-[17px] font-bold transition active:scale-[0.98] md:st-soft md:h-[88px] md:flex-col md:gap-2 md:text-[14px] md:text-brand"
                >
                  <Send className="size-6" strokeWidth={1.8} />
                  <span className="md:hidden">Settle</span>
                  <span className="hidden md:inline">Settle Payment</span>
                </button>

                {canRemind && (
                  <button
                    type="button"
                    onClick={startRemind}
                    className="st-soft flex h-14 items-center justify-center gap-2.5 rounded-2xl text-[17px] font-bold text-brand transition active:scale-[0.98] md:h-[88px] md:flex-col md:gap-2 md:text-[14px]"
                  >
                    <Bell className="size-6" strokeWidth={1.8} />
                    <span className="md:hidden">Remind</span>
                    <span className="hidden md:inline">Send Reminder</span>
                  </button>
                )}
              </div>
            </div>

            {/* Search */}
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Search people…"
              className="md:col-start-2 md:row-start-1"
            />

            {/* Filters */}
            <FilterChips
              items={chips}
              value={filter}
              onChange={setFilter}
              className="md:col-start-1 md:row-start-1 md:flex-wrap md:gap-2 md:[&>button]:px-3"
            />

            {/* People */}
            <div className="md:col-start-2 md:row-start-2">
              {stats.people.length === 0 ? (
                <EmptyState title="No shared expenses yet">
                  Once you split something with someone, they'll show up here.
                </EmptyState>
              ) : visible.length === 0 ? (
                <EmptyState title="Nobody matches">
                  Try a different search or filter.
                </EmptyState>
              ) : (
                <ul className="flex flex-col gap-3 md:st-card md:gap-0 md:divide-y md:divide-black/[0.06] md:overflow-hidden md:p-1">
                  {visible.map((person) => (
                    <PersonRow
                      key={person.id}
                      person={person}
                      expanded={expanded.has(person.id)}
                      canRemind={canRemind}
                      busy={String(reminding) === String(person.id)}
                      onToggle={() => toggle(person.id)}
                      onSettle={() => setSettling(person)}
                      onRemind={() => handleRemind(person)}
                    />
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {settling && (
        <SettleUpModal
          person={settling}
          onClose={() => setSettling(null)}
          onRecorded={handleRecorded}
        />
      )}

      <PickerModal
        open={picker !== null}
        title={
          picker === "settle"
            ? "Who do you want to pay?"
            : "Who should we remind?"
        }
        description={
          picker === "settle"
            ? "These are the people you need to pay."
            : "These are the people who will pay you."
        }
        items={(stats?.people ?? [])
          .filter((person) =>
            picker === "settle" ? person.net < 0 : person.net > 0,
          )
          .map((person) => ({
            key: person.id,
            label: person.name,
            sublabel: person.email,
            leading: (
              <Avatar name={person.name} id={person.id} size="size-10" />
            ),
            right: (
              <span
                className={`text-sm font-extrabold tabular-nums ${
                  person.net > 0 ? "text-leaf" : "text-rose"
                }`}
              >
                {formatRupees(Math.abs(person.net))}
              </span>
            ),
            onClick: () => {
              if (picker === "settle") {
                setPicker(null);
                setSettling(person);
              } else {
                handleRemind(person);
              }
            },
          }))}
        onClose={() => setPicker(null)}
        empty="Nobody to show."
      />
    </div>
  );
}
