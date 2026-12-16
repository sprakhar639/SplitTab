import { Navigate } from "react-router-dom";

import { homePath, isEnabled } from "../../config/features";

// Renders children only when the feature is switched on in
// src/config/features.js. A page route sends the visitor to the first page
// that is still on; an embedded section simply doesn't render (or shows
// `fallback`).
export default function FeatureGate({
  feature,
  variant = "section",
  fallback = null,
  redirectTo,
  children,
}) {
  if (isEnabled(feature)) return children;

  if (variant === "page") {
    return <Navigate to={redirectTo ?? homePath()} replace />;
  }

  return fallback;
}
