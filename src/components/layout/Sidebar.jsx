import { NavLink } from "react-router-dom";
import clsx from "clsx";
import { X } from "lucide-react";
import Logo from "../common/Logo";
import { NAV_ITEMS } from "../../constants/navItems";

export default function Sidebar({ role, open, onClose }) {
  // المريض مالوش سايد بار
  if (role === "patient") return null;

  const items = NAV_ITEMS[role] ?? [];

  return (
    <>
      {/* خلفية معتمة على الموبايل */}
      <div
        onClick={onClose}
        className={clsx(
          "fixed inset-0 z-30 bg-black/40 transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      />

      <aside
        className={clsx(
          "fixed inset-y-0 right-0 z-40 flex w-64 flex-col bg-surface shadow-lg transition-transform duration-200",
          "lg:static lg:z-auto lg:translate-x-0 lg:shadow-sm",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-5 py-4">
          <Logo />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="إغلاق القائمة"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-4">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                clsx(
                  "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-primary text-white"
                    : "text-slate-600 hover:bg-primary-soft hover:text-primary-dark"
                )
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}