import { useEffect, useState } from "react";
import { FileText, Trash2, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import {
  deleteCase,
  subscribeToDoctorDrafts,
} from "../../../services/casesService";

export default function DraftsPanel({ doctorId, currentId, onOpen, onClose, onDeleted }) {
  const [drafts, setDrafts] = useState(null); // null = جاري التحميل
  const [error, setError] = useState("");

  useEffect(() => {
    if (!doctorId) return;
    return subscribeToDoctorDrafts(doctorId, setDrafts, (err) =>
      setError(err.code ?? err.message)
    );
  }, [doctorId]);

  const remove = async (id) => {
    if (!window.confirm("متأكدة إنك عايزة تمسحي المسودة دي؟")) return;
    try {
      await deleteCase(id);
      onDeleted?.(id);
    } catch (err) {
      setError(err.code ?? err.message);
    }
  };

  return (
    <div className="mb-4 rounded-2xl bg-surface p-5 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold text-slate-800">
          المسودات المحفوظة {drafts ? `(${drafts.length})` : ""}
        </h2>
        <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600" aria-label="إغلاق">
          <X size={20} />
        </button>
      </div>

      {error && <p className="text-sm text-red-600">حصل خطأ ({error})</p>}
      {!error && drafts === null && <p className="text-sm text-slate-500">جاري التحميل...</p>}
      {drafts?.length === 0 && (
        <p className="text-sm text-slate-500">مفيش مسودات محفوظة.</p>
      )}

      <ul className="flex flex-col gap-2">
        {drafts?.map((d) => (
          <li
            key={d.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
          >
            <div className="flex items-center gap-3">
              <FileText size={20} className="text-primary" />
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {d.patientName || "مسودة بدون اسم"}
                  {d.id === currentId && (
                    <span className="mr-2 text-xs font-normal text-primary">(المفتوحة حالياً)</span>
                  )}
                </p>
                <p className="text-xs text-slate-500">
                  {[d.governorate, d.diagnosis].filter(Boolean).join(" • ") || "—"}
                  {d.updatedAt?.toDate && (
                    <> • آخر حفظ {d.updatedAt.toDate().toLocaleString("ar-EG")}</>
                  )}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button size="sm" onClick={() => onOpen(d.id)}>
                متابعة
              </Button>
              <button
                type="button"
                onClick={() => remove(d.id)}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                aria-label="مسح"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}