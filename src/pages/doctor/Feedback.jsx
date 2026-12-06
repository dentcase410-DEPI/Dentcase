import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import FeedbackCard from "../../components/feedback/FeedbackCard";
import useAuth from "../../hooks/useAuth";
import { subscribeToDoctorFeedback } from "../../services/feedbackService";

const TABS = [
  { key: "all", label: "الكل" },
  { key: "complaint", label: "الشكاوى" },
  { key: "opinion", label: "الآراء" },
];

export default function Feedback() {
  const { user } = useAuth();
  const [items, setItems] = useState(null); // null = جاري التحميل
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");

  useEffect(
    () =>
      subscribeToDoctorFeedback(user.uid, setItems, (err) =>
        setError(err.code ?? err.message)
      ),
    [user.uid]
  );

  const countOf = (key) =>
    key === "all"
      ? items?.length ?? 0
      : items?.filter((f) => f.type === key).length ?? 0;

  const visible = useMemo(
    () => (items ?? []).filter((f) => tab === "all" || f.type === tab),
    [items, tab]
  );

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-2 text-2xl font-bold text-slate-800">آراء وشكاوى المرضى</h1>
      <p className="mb-5 text-sm text-slate-500">
        آراء المرضى في الطلبة اللي عالجوهم، عشان تتابعي وتصححي أي أخطاء.
      </p>

      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={clsx(
              "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              tab === key
                ? "bg-primary text-white"
                : "bg-white text-slate-600 hover:bg-primary-soft"
            )}
          >
            {label} ({countOf(key)})
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في تحميل الآراء ({error})
        </p>
      )}
      {!error && items === null && <p className="text-slate-500">جاري التحميل...</p>}
      {items && visible.length === 0 && (
        <div className="rounded-2xl bg-surface p-8 text-center text-slate-500 shadow-sm">
          مفيش حاجة هنا.
        </div>
      )}

      <div className="flex flex-col gap-4">
        {visible.map((f) => (
          <FeedbackCard key={f.id} item={f} />
        ))}
      </div>
    </div>
  );
}