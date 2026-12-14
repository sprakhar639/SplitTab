import { LogOut, Plug, Repeat2, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { isFeatureReady } from "../../config/features";
import { useAuth } from "../../context/AuthContext";

const LINKS = [
  { to: "/profile", label: "Profile", icon: UserRound },
  { to: "/reminders", label: "Reminders", icon: Repeat2, feature: "reminders" },
  { to: "/integrations", label: "Integrations", icon: Plug, feature: "integrations" },
];

export default function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const displayName = user?.name || user?.username || user?.email || "User";

  useEffect(() => {
    if (!open) return undefined;

    function onPointerDown(event) {
      if (!ref.current?.contains(event.target)) setOpen(false);
    }

    function onKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    setOpen(false);
    await logout().catch(() => {});
    navigate("/login");
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Open account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="grid size-11 place-items-center rounded-full bg-[#d9f4e0] text-lg font-extrabold text-brand shadow-[0_4px_12px_-4px_rgba(27,138,67,0.4)] ring-1 ring-brand/10 transition hover:brightness-95"
      >
        {displayName.trim()[0]?.toUpperCase() ?? "?"}
      </button>

      {open && (
        <div role="menu" className="st-card absolute right-0 top-full z-50 mt-2 w-64 p-2">
          <div className="border-b border-black/5 px-3 pb-3 pt-2">
            <p className="truncate text-sm font-bold">{displayName}</p>
            <p className="truncate text-xs text-mute">{user?.email}</p>
          </div>

          <div className="py-1.5">
            {LINKS.map((link) => {
              const ready = !link.feature || isFeatureReady(link.feature);
              const Icon = link.icon;

              return (
                <Link
                  key={link.to}
                  to={link.to}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-black/[0.04] ${
                    ready ? "" : "opacity-55"
                  }`}
                >
                  <Icon className="size-4" />
                  <span className="flex-1">{link.label}</span>
                  {!ready && <span className="text-[10px] text-mute">Soon</span>}
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose transition hover:bg-rose-soft"
          >
            <LogOut className="size-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
