import { Outlet, useParams } from "react-router-dom";

import Loader from "../../../shared/components/Loader";
import GroupHeader from "../components/GroupHeader";
import useGroup from "../hooks/useGroup";

export default function GroupLayout() {
  const { groupId } = useParams();

  const { group, members, myId, isAdmin, loading, error, reload, setGroup } =
    useGroup(groupId);

  if (loading) {
    return <Loader label="Loading group…" />;
  }

  if (error) {
    return (
      <div className="flex flex-col gap-3 rounded-lg bg-red-50 px-4 py-3">
        <p className="text-sm font-semibold text-danger">{error}</p>

        <button
          type="button"
          onClick={reload}
          className="self-start text-xs font-bold text-deep hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!group) {
    return (
      <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-danger">
        Group not found.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <GroupHeader
        group={group}
        members={members}
        isAdmin={isAdmin}
        onRenamed={(name) => setGroup({ name })}
      />

      <Outlet
        context={{
          group,
          members,
          myId,
          isAdmin,
          reloadGroup: reload,
          setGroup,
        }}
      />
    </div>
  );
}
