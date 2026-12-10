import { useState } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "../shared/components/Navbar";
import MobileNavbar from "../shared/components/MobileNavbar";

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(true);

  return (
    <div
      className={`
        app-shell
        min-h-dvh
        text-ink
        md:grid
        transition-[grid-template-columns] duration-300 ease-in-out
        ${
          collapsed
            ? "md:grid-cols-[76px_minmax(0,1fr)]"
            : "md:grid-cols-[230px_minmax(0,1fr)]"
        }
      `}
    >
      {/* Desktop Sidebar */}
      <Navbar
        collapsed={collapsed}
        onToggle={() => setCollapsed((prev) => !prev)}
      />

      {/* Main Content */}
      <main className="min-w-0 px-4 pt-5 pb-24 sm:px-6 md:px-6 md:py-6 lg:px-8">
        <div className="mx-auto max-w-none">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileNavbar />
    </div>
  );
}
