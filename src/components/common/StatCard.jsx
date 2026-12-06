import clsx from "clsx";

export default function StatCard({
  label,
  value,
  icon: Icon,
  tone = "bg-primary-soft text-primary",
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-surface p-5 shadow-sm">
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-3xl font-bold text-slate-800">{value}</p>
      </div>
      <div className={clsx("flex h-12 w-12 items-center justify-center rounded-xl", tone)}>
        <Icon size={24} />
      </div>
    </div>
  );
}