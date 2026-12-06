import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import Button from "../../../components/ui/Button";
import useAuth from "../../../hooks/useAuth";
import { ACADEMIC_YEARS } from "../../../constants/academicYears";
import { getClinicStudents } from "../../../services/studentsService";

export default function StudentPicker({ governorate, busy, onSend, onCancel }) {
  const { user } = useAuth();
  const [students, setStudents] = useState(null); // null = جاري التحميل
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    getClinicStudents(user.uid)
      .then(setStudents)
      .catch((err) => setError(err.code ?? err.message));
  }, [user.uid]);

  // طلبة نفس محافظة الحالة الأول
  const list = useMemo(() => {
    const term = search.trim();
    return (students ?? [])
      .filter(
        (s) =>
          !term ||
          [s.fullName, s.university, s.college].some((v) => v?.includes(term))
      )
      .sort(
        (a, b) =>
          Number(b.governorate === governorate) -
          Number(a.governorate === governorate)
      );
  }, [students, search, governorate]);

  const yearLabel = (v) => ACADEMIC_YEARS.find((y) => y.value === v)?.label;

  return (
    <div className="mt-4 rounded-xl border border-slate-200 p-4">
      <h3 className="mb-3 font-bold text-slate-800">اختاري الطالب</h3>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="ابحثي بالاسم أو الجامعة أو الكلية"
        className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary"
      />

      {error && <p className="text-sm text-red-600">حصل خطأ ({error})</p>}
      {!error && students === null && <p className="text-sm text-slate-500">جاري التحميل...</p>}
      {students && list.length === 0 && (
        <p className="text-sm text-slate-500">مفيش طلاب مسجلين تحت عيادتك.</p>
      )}

      <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto">
        {list.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => setSelected(s)}
              className={clsx(
                "flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-right transition-colors",
                selected?.id === s.id
                  ? "border-primary bg-primary-soft"
                  : "border-slate-200 hover:border-primary/50"
              )}
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">{s.fullName}</p>
                <p className="text-xs text-slate-500">
                  {[s.university, s.college, yearLabel(s.academicYear), s.governorate]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>
              {s.governorate === governorate && (
                <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                  نفس المحافظة
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex gap-3">
        <Button disabled={!selected} loading={busy} onClick={() => onSend(selected)}>
          تأكيد الإرسال
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          إلغاء
        </Button>
      </div>
    </div>
  );
}