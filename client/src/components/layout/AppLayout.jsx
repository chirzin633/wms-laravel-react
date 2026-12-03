import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-canvas flex">
      {/* sidebar dekstop */}
      <Sidebar />

      {/* drawer mobile */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 ${
          mobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="fixed inset-0 bg-brand/40 z-40"
          onClick={() => setMobileOpen(false)}
        />
        <div
          className={`fixed inset-y-0 left-0 z-50 transition-transform duration-300 ease-out ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <Sidebar mobile onNavigate={() => setMobileOpen(false)} />
        </div>
      </div>

      {/* main content */}
      <div className="flex flex-1 flex-col min-w-0">
        <Header onOpenSidebar={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 lg:px-8 py-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
