import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { cloudinaryUrl } from "../../services/imageService";

export default function ImageGallery({ images, title = "صور الأشعة" }) {
  const [active, setActive] = useState(null); // الصورة المكبّرة

  // Esc يقفل الصورة المكبّرة
  useEffect(() => {
    if (!active) return;
    const onKey = (e) => e.key === "Escape" && setActive(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  if (!images?.length) return null;

  return (
    <div className="mt-5">
      <h2 className="mb-2 text-sm font-semibold text-slate-700">
        {title} ({images.length})
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((img) => (
          <button
            key={img.publicId ?? img.url}
            type="button"
            onClick={() => setActive(img)}
            className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50 hover:border-primary"
          >
            <img
              src={cloudinaryUrl(img.url, 400)}
              alt="صورة أشعة"
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </button>
        ))}
      </div>

      {active && (
        <div
          onClick={() => setActive(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-black/80 p-4"
        >
          <button
            type="button"
            onClick={() => setActive(null)}
            className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
            aria-label="إغلاق"
          >
            <X size={20} />
          </button>
          <img
            src={cloudinaryUrl(active.url, 1600)}
            alt="صورة أشعة"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded-lg object-contain"
          />
          <a
            href={active.url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-sm text-white underline"
          >
            فتح الصورة الأصلية
          </a>
        </div>
      )}
    </div>
  );
}