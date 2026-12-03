import { useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, LogOut, Menu, Search, User } from "lucide-react";

export default function Header(props) {
  const { onOpenSidebar } = props;
  const { user, logout, isLoggingOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // close dropdown
  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const initials = (user?.name ?? "?")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="h-18 shrink-0 bg-canvas/80 backdrop-blur-sm border-b border-border-subtle flex items-center gap-3 px-4 lg:px-8 sticky top-0 z-30">
      {/* Hamburger menu */}
      <button
        onClick={onOpenSidebar}
        className="lg:hidden p-2 -ml-2 rounded-full hover:bg-surface text-text-primary"
        aria-label="Buka menu"
      >
        <Menu className="w-5 h-5" strokeWidth={1.5} />
      </button>

      {/* search pill */}
      <div className="relative flex-1 max-w-[320px] hidden sm:block">
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.75 h-3.75 text-text-muted pointer-events-none"
          strokeWidth={1.5}
        />
        <input
          type="search"
          placeholder="Cari produk, dokumen, SKU..."
          className="w-full h-9 pl-10 pr-4 rounded-full bg-surface border border-border-subtle text-[13px] text-text-primary placeholder-text-muted focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 transition-all"
        />
      </div>

      <div className="flex-1" />

      {/* notifikasi */}
      <button
        className="relative w-9 h-9 rounded-full bg-surface border border-border-subtle hover:bg-surface-subtle flex items-center justify-center text-text-secondary transition-colors"
        aria-label="Notifikasi"
      >
        <Bell className="w-4 h-4 " strokeWidth={1.5} />
      </button>

      {/* profil dropdown */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2.5 pl-1 pr-2.5 py-1 rounded-full hover:bg-surface transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-accent text-brand font-bold text-[11px] flex items-center justify-center">
            {initials}
          </div>

          <div className="hidden sm:block text-left">
            <p className="text-[12.5px] font-semibold text-text-primary leading-tight max-w-35 truncate">
              {user?.name ?? "Tanpa Nama"}
            </p>
            <p className="text-[10.5px] text-text-secondary capitalize leading-tight">
              {user?.role ?? "-"}
            </p>
          </div>
          <ChevronDown
            className={`w-3.5 h-3.5 text-text-muted transition-transform ${menuOpen ? "rotate-180" : ""}`}
            strokeWidth={1.5}
          />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-[calc(100%+8px)] w-56 bg-surface rounded-2xl border border-border-subtle p-1.5 z-40">
            <button
              onClick={() => {
                setMenuOpen(false);
                navigate("/profile");
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-medium text-text-primary hover:bg-surface-subtle transition-colors"
            >
              <User className="w-4 h-4" strokeWidth={1.5} />
              Profil Saya
            </button>

            <div className="my-1 border-t border-border-subtle" />

            <button
              onClick={() => {
                setMenuOpen(false);
                logout();
              }}
              disabled={isLoggingOut}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[12.5px] font-medium text-negative hover:bg-negative/10 transition-colors disabled:opacity-60"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              {isLoggingOut ? "Keluar..." : "Keluar"}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
