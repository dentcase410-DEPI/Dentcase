import { useEffect, useState } from "react";
import { getClinicsByGovernorate } from "../../../services/clinicsService";

export default function ClinicSelect({ governorate, value, onChange, error }) {
  const [clinics, setClinics] = useState(null); // null = جاري التحميل
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    setClinics(null);
    setLoadError("");
    if (!governorate) return;

    let cancelled = false;
    getClinicsByGovernorate(governorate)
      .then((list) => !cancelled && setClinics(list))
      .catch((err) => !cancelled && setLoadError(err.code ?? err.message));
    return () => {
      cancelled = true;
    };
  }, [governorate]);

  // لو المحافظة اتغيرت والعيادة المختارة مش فيها، نصفّر الاختيار
  useEffect(() => {
    if (value && clinics && !clinics.some((c) => c.id === value)) onChange("");
  }, [clinics]); // eslint-disable-line react-hooks/exhaustive-deps

  let hint = "";
  if (!governorate) hint = "اختاري المحافظة الأول";
  else if (loadError) hint = `حصل خطأ في تحميل العيادات (${loadError})`;
  else if (clinics === null) hint = "جاري تحميل العيادات...";
  else if (clinics.length === 0) hint = "مفيش عيادات مسجلة في محافظتك لسه";

  return (
    <div>
      <label className="mb-1 block text-sm font-semibold text-slate-700">
        العيادة التابع لها <span className="text-red-600">*</span>
      </label>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={!clinics || clinics.length === 0}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary disabled:bg-slate-50"
      >
        <option value="">اختر العيادة</option>
        {clinics?.map((c) => (
          <option key={c.id} value={c.id}>
            {[c.clinicName, c.city].filter(Boolean).join(" - ")}
          </option>
        ))}
      </select>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}