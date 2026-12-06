import { CASE_TYPES, PAIN_LEVELS } from "../../../constants/caseOptions";

const labelOf = (list, value) => list.find((x) => x.value === value)?.label ?? "—";

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-slate-50 p-3">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-sm font-semibold text-slate-800">{children || "—"}</dd>
    </div>
  );
}

export default function ReviewStep({ values }) {
  const teeth = [...(values.affectedTeeth ?? [])].sort((a, b) => a - b).join("، ");

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid gap-3 sm:grid-cols-2">
        <Row label="اسم المريض">{values.patientName}</Row>
        <Row label="رقم الهاتف">{values.patientPhone}</Row>
        <Row label="المحافظة / المدينة">
          {[values.governorate, values.city].filter(Boolean).join(" - ")}
        </Row>
        <Row label="تاريخ الميلاد">{values.birthDate}</Row>
        <Row label="التشخيص المبدئي">{values.diagnosis}</Row>
        <Row label="نوع الحالة">{labelOf(CASE_TYPES, values.caseType)}</Row>
        <Row label="التخصص">{values.specialty}</Row>
        <Row label="درجة الألم">{labelOf(PAIN_LEVELS, values.painLevel)}</Row>
        <Row label="الأسنان المتأثرة">{teeth}</Row>
        <Row label="وصف الحالة">{values.description}</Row>
      </dl>

      <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
        بعد الإرسال هتظهر الحالة في "حالات قيد المراجعة".
      </p>
    </div>
  );
}