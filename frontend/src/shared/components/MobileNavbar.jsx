import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import { isFeatureReady } from "../../config/features";
import { useAuth } from "../../context/AuthContext";
import Avatar from "./Avatar";
import Icon from "./Icon";

const MAIN_LINKS = [
  { to: "/dashboard", label: "Home", icon: "dashboard" },
  { to: "/groups", label: "Groups", icon: "groups" },
  {
    to: "/munshi-ai",
    label: "Munshi AI",
    icon: "assistant",
    feature: "assistant",
    special: true,
  },
  {
    to: "/expenses",
    label: "Expenses",
    icon: "expenses",
    feature: "expenseHistory",
  },
  {
    to: "/settlements",
    label: "Settle",
    icon: "settlements",
    feature: "peopleBalances",
  },
];

const MENU_LINKS = [
  {
    to: "/profile",
    label: "Profile",
    icon: "profile",
  },
  {
    to: "/reminders",
    label: "Reminders",
    icon: "reminders",
    feature: "reminders",
  },
  {
    to: "/integrations",
    label: "Integrations",
    icon: "integrations",
    feature: "integrations",
  },
];

export default function MobileNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const displayName = user?.name || user?.username || user?.email || "User";

  async function handleLogout() {
    await logout().catch(() => {});
    setMenuOpen(false);
    navigate("/login");
  }

  return (
    <>
      {/* Mobile Profile Button */}
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-label="Open profile menu"
        aria-expanded={menuOpen}
        className="
          fixed right-4 top-4 z-50
          grid size-10 place-items-center
          rounded-full border border-white/70
          bg-white/80 shadow-md
          backdrop-blur-xl
          md:hidden
        "
      >
        <Avatar name={displayName} id={user?.id} />
      </button>

      {/* Profile Menu */}
      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="Close profile menu"
            onClick={() => setMenuOpen(false)}
            className="
              fixed inset-0 z-40
              bg-black/30 md:hidden
            "
          />

          <div
            className="
              fixed right-4 top-16 z-50
              w-64 overflow-hidden
              rounded-2xl border border-white/70
              bg-white/95 p-2 text-ink
              shadow-2xl backdrop-blur-xl
              md:hidden
            "
          >
            {/* User Information */}
            <div
              className="
              flex items-center gap-3
              border-b border-line px-3 py-3
            "
            >
              <Avatar name={displayName} id={user?.id} />

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{displayName}</p>

                <p className="text-xs text-mute">Your account</p>
              </div>
            </div>

            {/* Secondary Navigation */}
            <div className="py-2">
              {MENU_LINKS.map((link) => {
                const ready = !link.feature || isFeatureReady(link.feature);

                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) => `
                      flex items-center gap-3
                      rounded-xl px-3 py-3
                      text-sm font-medium
                      transition-colors
                      ${
                        isActive
                          ? "bg-[#EAF5E9] text-[#174B39]"
                          : "text-ink hover:bg-[#F2F6F3]"
                      }
                      ${!ready ? "opacity-50" : ""}
                    `}
                  >
                    <span
                      className="
                      grid size-6 place-items-center
                    "
                    >
                      <Icon name={link.icon} />
                    </span>

                    <span className="flex-1">{link.label}</span>

                    {!ready && (
                      <span className="text-[10px] text-mute">Soon</span>
                    )}
                  </NavLink>
                );
              })}
            </div>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="
                flex w-full items-center gap-3
                rounded-xl px-3 py-3
                text-sm font-medium text-red-600
                hover:bg-red-50
              "
            >
              <Icon name="logout" />
              Log out
            </button>
          </div>
        </>
      )}

      {/* Bottom Navigation */}
      <nav
        aria-label="Main navigation"
        className="
          fixed inset-x-0 bottom-0 z-40
          block md:hidden
          border-t border-white/10
          bg-[#082F26]
          px-1 pt-2
          pb-[calc(8px+env(safe-area-inset-bottom))]
          shadow-[0_-8px_30px_rgba(0,0,0,0.12)]
        "
      >
        <div
          className="
          mx-auto flex max-w-lg
          items-center justify-around
        "
        >
          {MAIN_LINKS.map((link) => {
            const ready = !link.feature || isFeatureReady(link.feature);

            return (
              <NavLink
                key={link.to}
                to={link.to}
                aria-label={link.label}
                className={({ isActive }) => `
                  flex min-w-0 flex-1 flex-col
                  items-center justify-center gap-1
                  py-1 transition-colors
                  ${
                    link.special
                      ? "text-[#B9F56A]"
                      : isActive
                        ? "text-[#C5F58A]"
                        : "text-white/55"
                  }
                  ${!ready ? "opacity-50" : ""}
                `}
              >
                {({ isActive }) => (
                  <>
                    {/* Navigation Icon */}
                    {link.special ? (
                      <span
                        className="
                          -mt-6 grid size-12
                          place-items-center
                          rounded-full
                          border-4 border-[#F2F6F3]
                          bg-[#B9F56A]
                          text-[#082F26]
                          shadow-[0_4px_18px_rgba(185,245,106,0.3)]
                          transition-transform
                          active:scale-95
                        "
                      >
                        <Icon name={link.icon} />
                      </span>
                    ) : (
                      <span
                        className="
                        grid size-6 place-items-center
                      "
                      >
                        <Icon name={link.icon} />
                      </span>
                    )}

                    {/* Navigation Label */}
                    <span
                      className={`
                        text-[10px] font-semibold
                        ${link.special ? "-mt-0.5" : ""}
                        ${isActive && !link.special ? "text-[#C5F58A]" : ""}
                      `}
                    >
                      {link.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}
