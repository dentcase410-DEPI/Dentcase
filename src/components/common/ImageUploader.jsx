import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { cloudinaryUrl, uploadImage } from "../../services/imageService";

export default function ImageUploader({
  value = [], // [{ url, publicId }]
  onChange,
  max = 6,
  label = "صور الأشعة",
}) {
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(null); // { index, total, percent }
  const [error, setError] = useState("");
  const uploading = progress !== null;

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ""; // عشان نقدر نختار نفس الصورة تاني
    if (files.length === 0) return;

    setError("");
    const room = max - value.length;
    const batch = files.slice(0, room);
    const skipped = files.length > room;

    let next = [...value];
    const failures = [];

    for (let i = 0; i < batch.length; i++) {
      setProgress({ index: i + 1, total: batch.length, percent: 0 });
      try {
        const img = await uploadImage(batch[i], (percent) =>
          setProgress({ index: i + 1, total: batch.length, percent })
        );
        next = [...next, img];
        onChange(next);
      } catch (err) {
        failures.push(`${batch[i].name}: ${err.message}`);
      }
    }

    setProgress(null);
    if (skipped) failures.push(`الحد الأقصى ${max} صور`);
    if (failures.length) setError(failures.join(" | "));
  };

  const remove = (publicId) =>
    onChange(value.filter((img) => img.publicId !== publicId));

  return (
    <div>
      <label className="mb-1 block text-sm font-semibold text-slate-700">
        {label}{" "}
        <span className="font-normal text-slate-400">
          ({value.length}/{max})
        </span>
      </label>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((img) => (
          <div
            key={img.publicId}
            className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
          >
            <img
              src={cloudinaryUrl(img.url, 400)}
              alt=""
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => remove(img.publicId)}
              className="absolute left-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 disabled:opacity-40"
              aria-label="حذف الصورة"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {value.length < max && (
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 text-sm text-slate-500 transition-colors hover:border-primary hover:text-primary disabled:cursor-wait disabled:opacity-60"
          >
            {uploading ? (
              <>
                <Loader2 size={24} className="animate-spin" />
                <span>
                  {progress.index}/{progress.total} - {progress.percent}%
                </span>
              </>
            ) : (
              <>
                <ImagePlus size={24} />
                <span>إضافة صور</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFiles}
      />

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}