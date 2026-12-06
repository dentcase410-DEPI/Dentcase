export default function Placeholder({ title }) {
  return (
    <div className="rounded-xl bg-surface p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-primary-dark">{title}</h1>
      <p className="mt-2 text-slate-500">صفحة مؤقتة</p>
    </div>
  );
}