import { NavLink } from "react-router-dom";

import { isFeatureReady } from "../../config/features";
import { NAV_ITEMS } from "../../config/nav";

// Phone bottom navigation. The account menu lives in the top bar.
export default function MobileNavbar() {
  // Features that aren't ready are hidden, so the bar adapts to what's left.
  const items = NAV_ITEMS.filter(
    (item) => !item.feature || isFeatureReady(item.feature),
  );

  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-40 rounded-t-[28px] bg-white px-3 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-12px_32px_-12px_rgba(6,37,30,0.2)] md:hidden"
    >
      <ul
        className="mx-auto grid max-w-lg gap-1"
        style={{
          gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
        }}
      >
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <li key={item.to} className="min-w-0">
              <NavLink
                to={item.to}
                className={({ isActive }) => `
                  flex flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[12px] leading-none transition
                  ${
                    isActive
                      ? item.special
                        ? "bg-[#064430] font-bold text-white shadow-[0_8px_16px_-8px_rgba(6,68,48,0.8)]"
                        : "bg-[#dff4e4] font-bold text-brand"
                      : "font-semibold text-ink/85"
                  }
                `}
              >
                <Icon className="size-[24px]" strokeWidth={1.9} />
                <span className="truncate">{item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
