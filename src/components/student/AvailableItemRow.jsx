import { Link } from "react-router-dom";
import { ChevronLeft, Star } from "lucide-react";
import clsx from "clsx";

export default function AvailableItemRow({ item, favorite, onToggleFavorite }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-surface p-4 shadow-sm">
      {onToggleFavorite && (
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={favorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
          className="shrink-0 rounded-full p-2 hover:bg-slate-100"
        >
          <Star
            size={20}
            className={clsx(favorite ? "fill-amber-400 text-amber-400" : "text-slate-400")}
          />
        </button>
      )}

      <Link to={item.to} className="flex min-w-0 flex-1 items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <span
              className={clsx(
                "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                item.kind === "booking"
                  ? "bg-amber-50 text-amber-700"
                  : "bg-sky-50 text-sky-700"
              )}
            >
              {item.badge}
            </span>
            <h3 className="truncate font-bold text-slate-800">{item.title}</h3>
          </div>
          <p className="truncate text-sm text-slate-500">
            {[item.line1, item.line2].filter(Boolean).join(" • ")}
          </p>
          {item.from && (
            <p className="truncate text-xs text-slate-400">من: {item.from}</p>
          )}
        </div>
        <ChevronLeft size={18} className="shrink-0 text-slate-400" />
      </Link>
    </div>
  );
}