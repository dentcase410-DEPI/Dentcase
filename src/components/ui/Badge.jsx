import clsx from "clsx";

const VARIANTS = {
  success: "bg-green-50 text-green-700",
  warning: "bg-orange-50 text-orange-700",
  danger: "bg-red-50 text-red-700",
  info: "bg-primary-soft text-primary-dark",
  neutral: "bg-slate-100 text-slate-600",
};

export default function Badge({ variant = "neutral", className, children }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        VARIANTS[variant],
        className
      )}
    >
      {children}
    </span>
  );
}