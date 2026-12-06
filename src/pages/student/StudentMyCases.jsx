import { useState } from "react";
import clsx from "clsx";
import AvailableItemRow from "../../components/student/AvailableItemRow";
import useAuth from "../../hooks/useAuth";
import useAvailableItems from "../../hooks/useAvailableItems";
import useFavorites from "../../hooks/useFavorites";

export default function StudentMyCases() {
  const { user } = useAuth();
  const { mine, declined, loading, error } = useAvailableItems(user.uid);
  const { isFav, toggle } = useFavorites(user.uid);
  const [tab, setTab] = useState("accepted");

  const tabs = [
    { key: "accepted", label: "المقبولة", list: mine },
    { key: "declined", label: "المرفوضة", list: declined },
  ];
  const current = tabs.find((t) => t.key === tab);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">حالاتي</h1>

      <div className="mb-5 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={clsx(
              "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              tab === t.key
                ? "bg-primary text-white"
                : "bg-white text-slate-600 hover:bg-primary-soft"
            )}
          >
            {t.label} ({t.list.length})
          </button>
        ))}
      </div>

      {error && (
        <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في التحميل ({error})
        </p>
      )}
      {loading && <p className="text-slate-500">جاري التحميل...</p>}

      {!loading && !error && current.list.length === 0 && (
        <div className="rounded-2xl bg-surface p-8 text-center text-slate-500 shadow-sm">
          {tab === "accepted"
            ? "مفيش حالات مقبولة لسه. الحالات اللي تقبليها بتظهر هنا."
            : "مفيش حاجة مرفوضة."}
        </div>
      )}

      <div className="flex flex-col gap-3">
        {current.list.map((it) => (
          <AvailableItemRow
            key={it.key}
            item={it}
            favorite={isFav(it.kind, it.refId)}
            onToggleFavorite={
              tab === "accepted" ? () => toggle(it.kind, it.refId) : undefined
            }
          />
        ))}
      </div>
    </div>
  );
}