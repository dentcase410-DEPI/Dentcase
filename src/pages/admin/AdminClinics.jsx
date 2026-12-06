import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import {
  CheckCircle2,
  Clock,
  LogOut,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Button from "../../components/ui/Button";
import Logo from "../../components/common/Logo";
import useAuth from "../../hooks/useAuth";
import { logoutUser } from "../../services/authService";
import {
  decideClinic,
  subscribeToAllClinics,
} from "../../services/clinicsService";

// الصورة في public/images/admin.png
const ADMIN_IMAGE = "/images/admin.png";

const TABS = [
  { key: "pending", label: "قيد المراجعة", icon: Clock },
  { key: "approved", label: "موافق عليها", icon: CheckCircle2 },
  { key: "rejected", label: "مرفوضة", icon: XCircle },
];

const BADGES = {
  pending: { label: "قيد المراجعة", style: "bg-amber-50 text-amber-700" },
  approved: { label: "موافق عليها", style: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "مرفوضة", style: "bg-red-50 text-red-700" },
};

const statusOf = (c) => c.status ?? "pending";

function Row({ label, children }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-sm font-semibold text-slate-800">{children || "—"}</dd>
    </div>
  );
}

function ClinicCard({ clinic }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const status = statusOf(clinic);
  const badge = BADGES[status] ?? BADGES.pending;

  const decide = async (approve) => {
    setBusy(true);
    setError("");
    try {
      await decideClinic(clinic.id, { approve, reason: reason.trim() });
      setRejecting(false);
      setReason("");
    } catch (err) {
      setError(`حصل خطأ (${err.code ?? err.message})`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-lg font-bold text-primary">
            {(clinic.clinicName || "ع").trim().charAt(0)}
          </span>
          <div>
            <h2 className="font-bold text-slate-800">
              {clinic.clinicName || "عيادة بدون اسم"}
            </h2>
            {clinic.createdAt?.toDate && (
              <p className="text-xs text-slate-400">
                تسجيل: {clinic.createdAt.toDate().toLocaleDateString("ar-EG")}
              </p>
            )}
          </div>
        </div>
        <span
          className={clsx(
            "rounded-full px-3 py-1 text-xs font-semibold",
            badge.style
          )}
        >
          {badge.label}
        </span>
      </div>

      <dl className="grid gap-2 sm:grid-cols-2">
        <Row label="الدكتور">{clinic.doctorName}</Row>
        <Row label="المحافظة / المدينة">
          {[clinic.governorate, clinic.city].filter(Boolean).join(" - ")}
        </Row>
        <Row label="الجامعة">{clinic.university}</Row>
        <Row label="العنوان">{clinic.address}</Row>
        <Row label="البريد الإلكتروني">
          <span dir="ltr">{clinic.email}</span>
        </Row>
        <Row label="رقم الهاتف">
          <span dir="ltr">{clinic.phone}</span>
        </Row>
      </dl>

      {status === "rejected" && clinic.rejectionReason && (
        <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          سبب الرفض: {clinic.rejectionReason}
        </p>
      )}

      {rejecting && (
        <div className="mt-3">
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            سبب الرفض (اختياري)
          </label>
          <textarea
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <div className="mt-4 flex gap-3">
        {!rejecting ? (
          <>
            {status !== "approved" && (
              <Button loading={busy} onClick={() => decide(true)}>
                موافقة
              </Button>
            )}
            {status !== "rejected" && (
              <Button variant="outline" onClick={() => setRejecting(true)}>
                {status === "approved" ? "إلغاء الموافقة" : "رفض"}
              </Button>
            )}
          </>
        ) : (
          <>
            <Button variant="danger" loading={busy} onClick={() => decide(false)}>
              تأكيد الرفض
            </Button>
            <Button variant="ghost" onClick={() => setRejecting(false)}>
              إلغاء
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminClinics() {
  const { user } = useAuth();
  const [clinics, setClinics] = useState(null); // null = جاري التحميل
  const [error, setError] = useState("");
  const [tab, setTab] = useState("pending");
  const [imageOk, setImageOk] = useState(true);

  useEffect(
    () =>
      subscribeToAllClinics(setClinics, (err) =>
        setError(err.code ?? err.message)
      ),
    []
  );

  const countOf = (key) =>
    clinics?.filter((c) => statusOf(c) === key).length ?? 0;

  const visible = useMemo(
    () => (clinics ?? []).filter((c) => statusOf(c) === tab),
    [clinics, tab]
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between bg-white px-4 py-3 shadow-sm sm:px-6">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="hidden h-6 w-px bg-slate-200 sm:block" />
          <span className="hidden text-sm text-slate-500 sm:block">
            لوحة الإدارة {user.fullName ? `- ${user.fullName}` : ""}
          </span>
        </div>
        <Button variant="outline" onClick={logoutUser}>
          <LogOut size={16} />
          تسجيل الخروج
        </Button>
      </header>

      <main className="mx-auto max-w-5xl p-4 sm:p-6">
        {/* الهيرو */}
        <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-l from-primary-dark to-primary p-6 text-white shadow-md sm:p-8 sm:pl-[44%]">
          <span className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-white/5" />

          {/* الصورة بتاخد ارتفاع الهيرو كله، وملزوقة في الحافة من غير مسافات */}
          {imageOk && (
            <img
              src={ADMIN_IMAGE}
              alt="مسؤول المنصة"
              onError={() => setImageOk(false)}
              className="absolute inset-y-0 left-0 hidden h-full w-[40%] object-cover sm:block"
            />
          )}

          <div className="relative max-w-xl">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <ShieldCheck size={14} />
              مسؤول المنصة
            </span>
            <h1 className="text-2xl font-bold leading-snug sm:text-3xl">
              أهلاً بك في لوحة إدارة DentCase
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/80 sm:text-base">
              راجع طلبات تسجيل العيادات ووافق على اللي يستحق، عشان نحافظ على
              منصة آمنة وموثوقة لكل الطلبة والمرضى.
            </p>

            <div className="mt-5 grid max-w-md grid-cols-3 gap-3">
              {TABS.map(({ key, label, icon: Icon }) => (
                <div
                  key={key}
                  className="rounded-2xl bg-white/15 p-3 backdrop-blur-sm"
                >
                  <Icon size={16} className="mb-1 text-white/80" />
                  <p className="text-2xl font-bold leading-none">
                    {clinics ? countOf(key) : "–"}
                  </p>
                  <p className="mt-1 text-xs text-white/80">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* العيادات */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-800">طلبات العيادات</h2>

          <div className="flex flex-wrap gap-2">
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
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            حصل خطأ في تحميل العيادات ({error})
          </p>
        )}
        {!error && clinics === null && (
          <p className="text-slate-500">جاري التحميل...</p>
        )}
        {clinics && visible.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center text-slate-500 shadow-sm">
            مفيش عيادات هنا.
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          {visible.map((c) => (
            <ClinicCard key={c.id} clinic={c} />
          ))}
        </div>
      </main>
    </div>
  );
}