import { Link } from "react-router-dom";
import Logo from "../common/Logo";
import useAuth from "../../hooks/useAuth";

const homeOf = (role) =>
  role === "patient" ? "/patient/my-booking" : `/${role}`;

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Logo />

        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
          <a href="#about" className="hover:text-primary">الفكرة</a>
          <a href="#how" className="hover:text-primary">كيف تعمل المنصة</a>
          <a href="#features" className="hover:text-primary">المميزات</a>
          <a href="#faq" className="hover:text-primary">الأسئلة الشائعة</a>
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <Link
              to={homeOf(user.role)}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
            >
              لوحة التحكم
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                تسجيل الدخول
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
              >
                إنشاء حساب
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}