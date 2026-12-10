import { NavLink, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { SIDEBAR_MENU } from "../../lib/constants";

export default function Sidebar(props) {
  const { mobile = false, onNavigate } = props;
  const { user } = useAuth();
  const location = useLocation();

  // filter menu yg boleh dilihat user
  function canSee(item) {
    return (
      !item.roles || item.roles.length === 0 || item.roles.includes(user?.role)
    );
  }

  return (
    <aside
      className={`${mobile ? "flex" : "hidden lg:flex"} flex-col w-60 shrink-0 h-screen sticky top-0 bg-brand text-white`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 h-18 border-b border-white/5 shrink-0 ">
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
          <path
            d="M13 4C7.47715 4 3 8.47715 3 14V18C3 23.5228 7.47715 28 13 28V4Z"
            fill="#F3D059"
          />
          <rect
            x="16"
            y="4"
            width="12"
            height="24"
            rx="4"
            fill="#F3D059"
            fillOpacity="0.88"
          />
        </svg>
        <span className="text-[18px] font-bold tracking-tight">
          MyWarehouse
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {SIDEBAR_MENU.map((group) => {
          const visibleItems = group.items.filter(canSee);
          if (visibleItems.length === 0) {
            return null;
          }

          return (
            <div key={group.section}>
              <p className="px-3 mb-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/40">
                {group.section}
              </p>
              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const [targetPath, targetSearch = ""] = item.to.split("?");

                  return (
                    <li key={item.label}>
                      <NavLink
                        to={item.to}
                        end={item.to === "/dashboard"}
                        onClick={onNavigate}
                        className={({ isActive }) => {
                          const active = targetSearch
                            ? location.pathname === targetPath &&
                              location.search === `?${targetSearch}`
                            : isActive && !location.search;

                          return `flex items-center gap-3 px-3 py-2.5 rounded-full text-[13px] font-medium transition-colors ${
                            active
                              ? "bg-accent text-brand font-semibold"
                              : "text-white/70 hover:text-white hover:bg-white/5"
                          }`;
                        }}
                      >
                        <Icon
                          className="w-4.25 h-4.25 shrink-0"
                          strokeWidth={1.5}
                        />
                        <span>{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Footer user mini */}
      <div className="px-4 py-4 border-t border-white/5 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-accent text-brand font-bold text-[11px] flex items-center justify-center">
            {(user?.name ?? "?")
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-[12.5px] font-semibold truncate">
              {user?.name ?? "Tanpa Nama"}
            </p>
            <p className="text-[10.5px] text-white/50 capitalize">
              {user?.role ?? "-"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
