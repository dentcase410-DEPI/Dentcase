import { LogOut, Menu } from "lucide-react";
import Logo from "../common/Logo";
import { ROLE_LABELS } from "../../constants/navItems";

export default function Topbar({ user, showMenu = true, onMenuClick, onLogout }) {
  const name = user?.fullName || user?.email || "";

  return (
    <header className="flex items-center justify-between bg-surface px-4 py-3 shadow-sm sm:px-6">
      {showMenu ? (
        <>
          <button
            onClick={onMenuClick}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="فتح القائمة"
          >
            <Menu size={22} />
          </button>

          {/* مسافة فاضية على الشاشات الكبيرة عشان الأزرار تفضل في الطرف التاني */}
          <span className="hidden lg:block" />
        </>
      ) : (
        <Logo />
      )}

      <div className="flex items-center gap-3">
        <div className="text-end leading-tight">
          <p className="text-sm font-semibold text-slate-800">{name}</p>
          <p className="text-xs text-slate-500">{ROLE_LABELS[user?.role]}</p>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm text-white hover:bg-primary-dark"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">تسجيل الخروج</span>
        </button>
      </div>
    </header>
  );
}