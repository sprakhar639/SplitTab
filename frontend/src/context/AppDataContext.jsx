import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { loadOverview } from "../features/overview/overview.service";

const AppDataContext = createContext(null);

// Caches the overview data across route changes so screens paint instantly
// and then quietly refresh in the background.
export function AppDataProvider({ children }) {
  const requestId = useRef(0);

  const [state, setState] = useState({ data: null, loading: true, error: "" });

  const refresh = useCallback(async () => {
    const current = ++requestId.current;

    setState((prev) => ({ ...prev, error: "" }));

    try {
      const data = await loadOverview();

      if (current !== requestId.current) return;

      setState({ data, loading: false, error: "" });
    } catch (err) {
      if (current !== requestId.current) return;

      setState((prev) => ({
        ...prev,
        loading: false,
        error: err?.message || "Unable to load your data.",
      }));
    }
  }, []);

  const value = useMemo(() => ({ ...state, refresh }), [state, refresh]);

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppData() {
  const context = useContext(AppDataContext);

  if (!context) {
    throw new Error("useAppData must be used inside AppDataProvider");
  }

  return context;
}

// Used by screens: returns cached data immediately and refreshes on mount.
// eslint-disable-next-line react-refresh/only-export-components
export function useOverview() {
  const context = useAppData();
  const { refresh } = context;

  useEffect(() => {
    refresh();
  }, [refresh]);

  return context;
}
