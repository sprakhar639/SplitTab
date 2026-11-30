import { useCallback, useEffect, useRef, useState } from "react";

import { useAuth } from "../../../context/AuthContext";
import { getGroup, getMembers } from "../group.service";

// Loads a group with its members and the current user's membership.
export default function useGroup(groupId) {
  const { user } = useAuth();
  const requestId = useRef(0);

  const [state, setState] = useState({
    group: null,
    members: [],
    loading: true,
    error: "",
  });

  const reload = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setState((prev) => ({
      ...prev,
      loading: true,
      error: "",
    }));

    try {
      const [group, members] = await Promise.all([
        getGroup(groupId),
        getMembers(groupId),
      ]);

      if (currentRequest !== requestId.current) return;

      setState({
        group,
        members: Array.isArray(members) ? members : [],
        loading: false,
        error: "",
      });
    } catch (error) {
      if (currentRequest !== requestId.current) return;

      setState((prev) => ({
        ...prev,
        loading: false,
        error: error?.message || "Unable to load group.",
      }));
    }
  }, [groupId]);

  // Load group data on mount and whenever groupId changes.
  useEffect(() => {
    reload();

    return () => {
      requestId.current += 1;
    };
  }, [reload]);

  const me = state.members.find(
    (member) => String(member.id) === String(user?.id),
  );

  const setGroup = useCallback((changes) => {
    setState((prev) => ({
      ...prev,
      group: prev.group ? { ...prev.group, ...changes } : prev.group,
    }));
  }, []);

  return {
    ...state,
    myId: user?.id ?? null,
    isAdmin: me?.role?.toUpperCase() === "ADMIN",
    reload,
    setGroup,
  };
}
