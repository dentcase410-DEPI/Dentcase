import { Link } from "react-router-dom";
import clsx from "clsx";
import { ArrowRight, ShieldCheck, Users, TrendingUp } from "lucide-react";
import Logo from "../common/Logo";

const FEATURES = [
  { icon: ShieldCheck, title: "بيئة آمنة" },
  { icon: Users, title: "متابعة سهلة" },
  { icon: TrendingUp, title: "تطوير مهاراتك" },
];

export default function AuthLayout({
  subtitle,
  wide = false,
  backTo = "/",
  backLabel = "العودة للرئيسية",
  image = "/images/login-hero.jpg",
  children,
}) {
  return (
    <div className="min-h-screen bg-primary-soft/40">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6">
        <header className="flex items-center justify-between">
          <Link
            to={backTo}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-primary"
          >
            <ArrowRight size={16} />
            {backLabel}
          </Link>
          <Logo />
        </header>

        <main
          className={clsx(
            "flex-1 py-8",
            wide
              ? "flex items-start justify-center"
              : "grid items-center gap-10 lg:grid-cols-2"
          )}
        >
          <div
            className={clsx(
              "w-full rounded-2xl bg-surface p-6 shadow-sm",
              wide ? "max-w-3xl" : "mx-auto max-w-md"
            )}
          >
            {children}
          </div>

          {!wide && (
  <div className="relative hidden min-h-[480px] overflow-hidden rounded-3xl shadow-lg lg:block">
    <img
      src={image}
      alt="عيادة أسنان"
      className="absolute inset-0 h-full w-full object-cover"
    />

    {/* الكلام أقصى اليمين في المنتصف */}
    <div className="absolute inset-y-0 right-8 flex max-w-[55%] flex-col justify-center text-right">
      <h2 className="text-3xl font-bold leading-snug text-slate-800">
        مرحباً بك في
        <span className="block text-primary">DentCase</span>
      </h2>
      <p className="mt-3 text-base font-medium text-slate-600">
        {subtitle}
      </p>
    </div>
  </div>
)}
        </main>

        {!wide && (
          <footer className="grid grid-cols-3 gap-4 rounded-2xl bg-surface p-4 shadow-sm">
            {FEATURES.map(({ icon: Icon, title }) => (
              <div
                key={title}
                className="flex flex-col items-center gap-2 text-sm font-semibold text-slate-700 sm:flex-row sm:justify-center"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <Icon size={18} />
                </span>
                {title}
              </div>
            ))}
          </footer>
        )}
      </div>
    </div>
  );
}