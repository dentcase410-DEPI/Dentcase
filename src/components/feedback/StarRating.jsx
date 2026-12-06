import { Star } from "lucide-react";
import clsx from "clsx";

// لو بعتي onChange بتبقى نجوم تتضغط، وإلا للعرض بس
export default function StarRating({ value = 0, onChange, size = 18 }) {
  return (
    <div className="flex items-center gap-0.5" dir="ltr">
      {[1, 2, 3, 4, 5].map((n) => {
        const star = (
          <Star
            size={size}
            className={clsx(
              n <= value ? "fill-amber-400 text-amber-400" : "text-slate-300"
            )}
          />
        );
        return onChange ? (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-label={`${n} نجوم`}
          >
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        );
      })}
    </div>
  );
}