import AvailableItemRow from "../../components/student/AvailableItemRow";
import useAuth from "../../hooks/useAuth";
import useAvailableItems from "../../hooks/useAvailableItems";
import useFavorites from "../../hooks/useFavorites";

export default function StudentFavorites() {
  const { user } = useAuth();
  const { all, loading, error } = useAvailableItems(user.uid);
  const { isFav, toggle } = useFavorites(user.uid);

  const favorites = all.filter((it) => isFav(it.kind, it.refId));

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">
        المفضلة ({favorites.length})
      </h1>

      {error && (
        <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في التحميل ({error})
        </p>
      )}
      {loading && <p className="text-slate-500">جاري التحميل...</p>}

      {!loading && !error && favorites.length === 0 && (
        <div className="rounded-2xl bg-surface p-8 text-center text-slate-500 shadow-sm">
          مفيش حالات في المفضلة. دوسي على النجمة جنب أي حالة.
        </div>
      )}

      <div className="flex flex-col gap-3">
        {favorites.map((it) => (
          <AvailableItemRow
            key={it.key}
            item={it}
            favorite
            onToggleFavorite={() => toggle(it.kind, it.refId)}
          />
        ))}
      </div>
    </div>
  );
}