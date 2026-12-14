import { Navigate } from "react-router-dom";

import { isFeatureReady } from "../../config/features";

// Renders children only when the feature's backend support is ready. A
// feature that isn't ready is hidden: a page route sends the visitor home,
// and an embedded section simply doesn't render (or shows `fallback`).
export default function FeatureGate({
  feature,
  variant = "section",
  fallback = null,
  children,
}) {
  if (isFeatureReady(feature)) return children;

  if (variant === "page") return <Navigate to="/dashboard" replace />;

  return fallback;
}
