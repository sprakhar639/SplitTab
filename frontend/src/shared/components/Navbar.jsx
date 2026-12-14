import { PanelLeftClose, PanelLeftOpen, Repeat2 } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

import { isFeatureReady } from "../../config/features";
import { NAV_FOOTER, NAV_ITEMS } from "../../config/nav";
import { ComingSoonBadge } from "./ComingSoon";
import Logo, { LogoMark } from "./Logo";

// Desktop only, so the phone's bottom bar stays at five items.
const REMINDERS = {
  to: "/reminders",
  label: "Reminders",
  icon: Repeat2,
  feature: "reminders",
};

// Two overlapping mountains at the foot of the sidebar.
function Hills() {
  return (
    <svg
      viewBox="0 0 248 300"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hill-back" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#2a9d5c" />
          <stop offset="1" stopColor="#0a4d31" />
        </linearGradient>
        <linearGradient id="hill-front" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#23a35c" />
          <stop offset="1" stopColor="#07432a" />
        </linearGradient>
      </defs>
      <path
        d="M0 70C30 22 70 4 105 24C140 44 150 86 190 100C215 108 235 96 248 82V300H0Z"
        fill="url(#hill-back)"
      />
      <path
        d="M0 150C28 126 58 128 92 150C128 172 160 176 196 138C216 118 236 112 248 118V300H0Z"
        fill="url(#hill-front)"
      />
    </svg>
  );
}

function SidebarLink({ item, collapsed }) {
  const ready = !item.feature || isFeatureReady(item.feature);
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      title={collapsed ? item.label : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={({ isActive }) => `
        relative flex h-10 items-center rounded-xl text-[14.5px] font-medium transition
        ${collapsed ? "w-10 justify-center" : "gap-3.5 px-3.5"}
        ${
          isActive
            ? "bg-gradient-to-b from-[#2dae68] to-[#1c9650] text-white shadow-[0_10px_20px_-10px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.22)]"
            : "text-white/90 hover:bg-white/10"
        }
      `}
    >
      <Icon className="size-[19px] shrink-0" strokeWidth={1.8} />

      {!collapsed && (
        <span className="flex min-w-0 flex-1 items-center justify-between whitespace-nowrap">
          {item.label}
          {item.feature && !ready && <ComingSoonBadge tone="dark" />}
        </span>
      )}
    </NavLink>
  );
}

export default function Navbar({ collapsed, onToggle }) {
  return (
    <aside className="sticky top-0 z-40 hidden h-dvh min-h-0 flex-col overflow-hidden rounded-r-[14px] bg-[linear-gradient(180deg,#0a5a3b_0%,#07442c_50%,#05301f_100%)] px-4 py-5 text-white shadow-[10px_0_30px_-12px_rgba(6,37,30,0.35)] md:flex">
      <Hills />

      <div
        className={`relative z-10 flex min-h-0 flex-1 flex-col ${collapsed ? "items-center" : ""}`}
      >
        {/* Logo: goes to Home */}
        <Link
          to="/dashboard"
          aria-label="SplitTab home"
          className={`flex h-12 shrink-0 items-center rounded-2xl ${
            collapsed ? "w-12 justify-center" : "px-1"
          }`}
        >
          {collapsed ? (
            <LogoMark className="size-9" />
          ) : (
            <Logo
              textClass="text-white"
              textSize="text-[30px]"
              markClass="size-11"
            />
          )}
        </Link>

        <nav
          className={`mt-3 flex flex-col gap-1 border-t border-white/15 pt-3 ${
            collapsed ? "w-full items-center" : ""
          }`}
        >
          {[...NAV_ITEMS, REMINDERS].map((item) => (
            <SidebarLink key={item.to} item={item} collapsed={collapsed} />
          ))}
        </nav>

        <div
          className={`mt-auto flex flex-col gap-1 border-t border-white/15 pt-3 ${
            collapsed ? "w-full items-center" : ""
          }`}
        >
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : undefined}
            className={`flex h-10 items-center rounded-xl text-[14.5px] font-medium text-white/90 transition hover:bg-white/10 ${
              collapsed ? "w-10 justify-center" : "gap-3.5 px-3.5"
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-[19px]" strokeWidth={1.8} />
            ) : (
              <>
                <PanelLeftClose className="size-[19px]" strokeWidth={1.8} />
                Collapse
              </>
            )}
          </button>
          {NAV_FOOTER.map((item) => (
            <SidebarLink key={item.to} item={item} collapsed={collapsed} />
          ))}
        </div>
      </div>
    </aside>
  );
}
