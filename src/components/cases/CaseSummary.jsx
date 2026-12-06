import { CASE_TYPES, PAIN_LEVELS } from "../../constants/caseOptions";

const labelOf = (list, value) => list.find((x) => x.value === value)?.label;

function ageOf(birthDate) {
  if (!birthDate) return "";
  const b = new Date(birthDate);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age;
}

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-slate-50 p-3">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-sm font-semibold text-slate-800">{children || "—"}</dd>
    </div>
  );
}

export default function CaseSummary({ item, showPatient = true }) {
  const age = ageOf(item.birthDate);
  const gender = item.gender === "female" ? "أنثى" : item.gender === "male" ? "ذكر" : "";
  const teeth = [...(item.affectedTeeth ?? [])].sort((a, b) => a - b).join("، ");

  return (
    <div className="flex flex-col gap-3">
      <dl className="grid gap-3 sm:grid-cols-2">
        {showPatient ? (
          <>
            <Row label="اسم المريض">{item.patientName}</Row>
            <Row label="رقم الهاتف">
              <span dir="ltr">{item.patientPhone}</span>
            </Row>
          </>
        ) : null}
        <Row label="الجنس / السن">
          {[gender, age !== "" ? `${age} سنة` : ""].filter(Boolean).join(" - ")}
        </Row>
        <Row label="المحافظة / المدينة">
          {[item.governorate, item.city].filter(Boolean).join(" - ")}
        </Row>
        <Row label="التشخيص المبدئي">{item.diagnosis}</Row>
        <Row label="نوع الحالة">{labelOf(CASE_TYPES, item.caseType)}</Row>
        <Row label="التخصص">{item.specialty}</Row>
        <Row label="درجة الألم">{labelOf(PAIN_LEVELS, item.painLevel)}</Row>
        <Row label="الأسنان المتأثرة">{teeth}</Row>
      </dl>

      {item.description && (
        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          <span className="font-semibold">وصف الحالة: </span>
          {item.description}
        </p>
      )}
    </div>
  );
}