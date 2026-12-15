import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import SplashLoader from "../shared/components/SplashLoader";

export default function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();

  if (user === undefined) return <SplashLoader label="Checking your session…" />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
