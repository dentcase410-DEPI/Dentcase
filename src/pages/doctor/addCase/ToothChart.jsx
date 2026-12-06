import clsx from "clsx";

const UPPER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

export default function ToothChart({ value = [], onChange, error }) {
  const toggle = (n) =>
    onChange(value.includes(n) ? value.filter((x) => x !== n) : [...value, n]);

  const Row = ({ teeth }) => (
    <div className="flex flex-wrap justify-center gap-1.5">
      {teeth.map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => toggle(n)}
          className={clsx(
            "h-8 w-8 rounded-full border text-xs font-semibold transition-colors",
            value.includes(n)
              ? "border-primary bg-primary text-white"
              : "border-slate-300 bg-white text-slate-600 hover:border-primary"
          )}
        >
          {n}
        </button>
      ))}
    </div>
  );

  return (
    <div>
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        الأسنان المتأثرة <span className="text-red-600">*</span>
      </span>

      <div dir="ltr" className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4">
        <p className="text-center text-xs text-slate-400">فك علوي</p>
        <Row teeth={UPPER} />
        <hr className="border-slate-200" />
        <Row teeth={LOWER} />
        <p className="text-center text-xs text-slate-400">فك سفلي</p>
      </div>

      <p className="mt-2 text-xs text-slate-500">
        المختار: {value.length ? [...value].sort((a, b) => a - b).join("، ") : "—"}
      </p>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}