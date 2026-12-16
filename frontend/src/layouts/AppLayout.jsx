import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { AppDataProvider } from "../context/AppDataContext";
import MobileNavbar from "../shared/components/MobileNavbar";
import Navbar from "../shared/components/Navbar";
import { MobileTopBar } from "../shared/components/PageHeader";
import TopActions from "../shared/components/TopActions";

// Screens that haven't been moved to the new design yet. They keep their
// original look (and the original glass styling) inside the new shell.
const LEGACY = [/^\/profile/, /^\/integrations/, /^\/help/];

// Below this width the full 248px sidebar leaves too little room for the
// page, so it starts (and returns to) the slim icon rail.
const NARROW = "(max-width: 1099px)";

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(
    () => window.matchMedia(NARROW).matches,
  );

  useEffect(() => {
    const query = window.matchMedia(NARROW);
    const sync = (event) => setCollapsed(event.matches);

    query.addEventListener("change", sync);

    return () => query.removeEventListener("change", sync);
  }, []);
  const { pathname } = useLocation();

  const legacy = LEGACY.some((pattern) => pattern.test(pathname));

  // The Profile page is the account screen, so it has no account menu.
  const accountMenu = !/^\/profile/.test(pathname);

  return (
    <AppDataProvider>
      <div
        className={`
          app-shell min-h-dvh text-ink md:grid
          transition-[grid-template-columns] duration-300 ease-in-out
          ${collapsed ? "md:grid-cols-[92px_minmax(0,1fr)]" : "md:grid-cols-[248px_minmax(0,1fr)]"}
        `}
      >
        <Navbar
          collapsed={collapsed}
          onToggle={() => setCollapsed((prev) => !prev)}
        />

        <main
          className={
            legacy
              ? "min-w-0 px-4 pt-4 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-6 md:px-6 md:py-6 lg:px-8"
              : "st-main min-w-0 px-4 pt-4 pb-[calc(7rem+env(safe-area-inset-bottom))] md:px-8 md:pt-7 md:pb-10"
          }
        >
          <div className="@container mx-auto w-full min-w-0 max-w-[1240px]">
            {legacy && (
              <>
                <MobileTopBar menu={accountMenu} />
                <div className="mb-4 hidden justify-end md:flex">
                  <TopActions menu={accountMenu} />
                </div>
              </>
            )}

            <Outlet />
          </div>
        </main>

        <MobileNavbar />
      </div>
    </AppDataProvider>
  );
}
