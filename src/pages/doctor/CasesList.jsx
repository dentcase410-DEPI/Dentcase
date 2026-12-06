import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import clsx from "clsx";
import useAuth from "../../hooks/useAuth";
import CaseStatusBadge from "../../components/cases/CaseStatusBadge";
import { CASE_STATUS } from "../../constants/caseStatus";
import { subscribeToDoctorCases } from "../../services/casesService";

const TABS = [
  { key: "all", label: "الكل" },
  { key: CASE_STATUS.DRAFT, label: "المسودات" },
  { key: CASE_STATUS.REVIEW, label: "قيد المراجعة" },
  { key: CASE_STATUS.SENT, label: "مرسلة للطلبة" },
  { key: CASE_STATUS.ACCEPTED, label: "مقبولة" },
  { key: CASE_STATUS.REJECTED, label: "مرفوضة" },
];

export default function CasesList({ initialTab = "all" }) {
  const { user } = useAuth();
  const [cases, setCases] = useState(null); // null = جاري التحميل
  const [error, setError] = useState("");
  const [tab, setTab] = useState(initialTab);
  const [search, setSearch] = useState("");

  useEffect(
    () =>
      subscribeToDoctorCases(user.uid, setCases, (err) =>
        setError(err.code ?? err.message)
      ),
    [user.uid]
  );

  const countOf = (key) =>
    key === "all"
      ? cases?.length ?? 0
      : cases?.filter((c) => c.status === key).length ?? 0;

  const visible = useMemo(() => {
    const term = search.trim();
    return (cases ?? []).filter(
      (c) =>
        (tab === "all" || c.status === tab) &&
        (!term ||
          [c.patientName, c.diagnosis, c.governorate].some((v) => v?.includes(term)))
    );
  }, [cases, tab, search]);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">الحالات</h1>
        <Link
          to="/doctor/cases/new"
          className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          <Plus size={16} />
          إضافة حالة جديدة
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={clsx(
              "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              tab === key
                ? "bg-primary text-white"
                : "bg-white text-slate-600 hover:bg-primary-soft"
            )}
          >
            {label} ({countOf(key)})
          </button>
        ))}
      </div>

      <div className="relative mb-5">
        <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحثي باسم المريض أو التشخيص أو المحافظة"
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-3 text-sm outline-none focus:border-primary"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في تحميل الحالات ({error})
        </p>
      )}
      {!error && cases === null && <p className="text-slate-500">جاري التحميل...</p>}
      {cases && visible.length === 0 && (
        <div className="rounded-2xl bg-surface p-8 text-center text-slate-500 shadow-sm">
          مفيش حالات هنا.
        </div>
      )}

      <div className="flex flex-col gap-3">
        {visible.map((c) => (
          <Link
            key={c.id}
            to={
              c.status === CASE_STATUS.DRAFT
                ? `/doctor/cases/new?draft=${c.id}`
                : `/doctor/cases/${c.id}`
            }
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-4 shadow-sm transition-shadow hover:shadow-md"
          >
            <div>
              <p className="font-bold text-slate-800">
                {c.patientName || "مسودة بدون اسم"}
              </p>
              <p className="text-sm text-slate-500">
                {[c.diagnosis, c.specialty, c.governorate].filter(Boolean).join(" • ") || "—"}
              </p>
              {c.assignedStudentName &&
                (c.status === CASE_STATUS.SENT || c.status === CASE_STATUS.ACCEPTED) && (
                  <p className="mt-1 text-xs text-slate-500">
                    الطالب: {c.assignedStudentName}
                  </p>
                )}
            </div>
            <CaseStatusBadge status={c.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}