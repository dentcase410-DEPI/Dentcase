import clsx from "clsx";

export default function Card({ className, children, ...props }) {
  return (
    <div
      className={clsx(
        "rounded-xl border border-slate-100 bg-surface p-5 shadow-sm",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}