import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { isEnabled } from "../../../config/features";
import { LogInIcon, UserPlusIcon } from "./AuthIcons";

const TABS = [
  { key: "login", to: "/login", label: "Log In", icon: LogInIcon },
  { key: "register", to: "/register", label: "Sign Up", icon: UserPlusIcon },
];

// Remembers the tab that was active before the route changed, so the pill can
// slide from there instead of appearing in place on the freshly mounted page.
let lastActive = null;

export default function AuthTabs({ active }) {
  const tabs = TABS.filter(
    (tab) => tab.key !== "register" || isEnabled("registration"),
  );
  const location = useLocation();
  const [shown, setShown] = useState(lastActive ?? active);

  useEffect(() => {
    lastActive = active;

    if (shown === active) return undefined;

    // Two frames: let the browser paint the old position first.
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setShown(active));
    });

    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [active, shown]);

  const carriedState = location.state?.from
    ? { from: location.state.from }
    : undefined;

  // With Sign Up switched off there is nothing to switch between.
  if (tabs.length < 2) return null;

  return (
    <nav className="as-auth-tabs" aria-label="Authentication">
      <span className="as-tab-pill" data-pos={shown} aria-hidden="true" />

      {tabs.map(({ icon: Icon, ...tab }) => (
        <Link
          key={tab.key}
          to={tab.to}
          state={carriedState}
          className={`as-auth-tab ${shown === tab.key ? "as-is-active" : ""}`}
          aria-current={active === tab.key ? "page" : undefined}
          onClick={(e) => {
            if (active === tab.key) e.preventDefault();
          }}
          aria-label={tab.label}
          title={tab.label}
        >
          <Icon className="as-tab-icon" />
          <span className="as-tab-label">{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
