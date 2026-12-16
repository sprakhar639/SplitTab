import { isEnabled } from "../../../config/features";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useOverview } from "../../../context/AppDataContext";
import { useAuth } from "../../../context/AuthContext";
import FilterChips from "../../../shared/components/FilterChips";
import Loader from "../../../shared/components/Loader";
import { EmptyState, ErrorNotice } from "../../../shared/components/Notice";
import PageHeader, { MobileTopBar } from "../../../shared/components/PageHeader";
import SearchInput from "../../../shared/components/SearchInput";
import { computeStats, sameId } from "../../overview/overview.utils";
import CreateGroupModal from "../components/CreateGroupModal";
import GroupCard from "../components/GroupCard";

function CreateButton({ onClick, className = "" }) {
  if (!isEnabled("createGroup")) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`st-primary inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-5 text-[15px] font-bold transition active:scale-[0.98] ${className}`}
    >
      <Plus className="size-5" strokeWidth={2} />
      Create Group
    </button>
  );
}

export default function Groups() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const myId = user?.id ?? null;

  const { data, error, refresh } = useOverview();

  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const stats = useMemo(() => (data && myId ? computeStats(data, myId) : null), [data, myId]);

  const all = useMemo(() => data?.groups ?? [], [data]);
  const owned = useMemo(() => all.filter((group) => sameId(group.createdById, myId)), [all, myId]);
  const shared = useMemo(() => all.filter((group) => !sameId(group.createdById, myId)), [all, myId]);

  const pools = { all, owned, shared };
  const q = query.trim().toLowerCase();
  const visible = pools[filter].filter((group) => !q || group.name.toLowerCase().includes(q));

  const chips = [
    { key: "all", label: `All (${all.length})` },
    { key: "owned", label: `Owned by me (${owned.length})` },
    { key: "shared", label: `Shared with me (${shared.length})` },
  ];

  return (
    <div className="flex flex-col">
      <MobileTopBar />

      {/* Phone title row */}
      <div className="mb-4 flex items-start justify-between gap-3 md:hidden">
        <div className="min-w-0">
          <h1 className="text-[34px] font-extrabold leading-none tracking-tight">Groups</h1>
          <p className="mt-2 text-[14.5px] text-mute">Manage shared expenses with your people</p>
        </div>
        <CreateButton onClick={() => setCreateOpen(true)} className="mt-1 shrink-0 !px-4" />
      </div>

      <PageHeader title="Groups" subtitle="Manage shared expenses with your people.">
        {isEnabled("groupSearch") && (
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Search groups…"
          className="w-[300px] max-w-[32vw]"
        />
        )}
      </PageHeader>

      {/* Phone search */}
      {isEnabled("groupSearch") && (
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder="Search groups…"
        className="mb-4 md:hidden"
      />
      )}

      <div className="mb-4 flex items-center justify-between gap-4">
        <FilterChips items={chips} value={filter} onChange={setFilter} />
        <div className="hidden shrink-0 md:block">
          <CreateButton onClick={() => setCreateOpen(true)} />
        </div>
      </div>

      {!data ? (
        error ? (
          <ErrorNotice message={error} onRetry={refresh} />
        ) : (
          <Loader label="Loading groups…" />
        )
      ) : (
        <div className="flex flex-col gap-4">
          {error && <ErrorNotice message={error} onRetry={refresh} />}

          {all.length === 0 ? (
            <EmptyState
              title="No groups yet"
              action={
                <CreateButton onClick={() => setCreateOpen(true)} className="mt-2" />
              }
            >
              Create a group for your next trip, flat or night out.
            </EmptyState>
          ) : visible.length === 0 ? (
            <EmptyState title="No groups match">
              Try a different search or filter.
            </EmptyState>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {visible.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  balance={stats.groupBalances.get(group.id) ?? 0}
                  showAddExpense
                />
              ))}
            </div>
          )}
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
    </div>
  );
}
