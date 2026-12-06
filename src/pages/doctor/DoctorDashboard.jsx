import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import {
  Bell,
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  GraduationCap,
  Inbox,
  MapPin,
  MessageSquare,
  Pencil,
  Plus,
  Send,
  User,
  XCircle,
} from "lucide-react";
import { ToothIcon } from "../../components/common/Logo";
import useAuth from "../../hooks/useAuth";
import { subscribeToDoctorCases } from "../../services/casesService";
import { subscribeToAllBookings } from "../../services/bookingService";
import { subscribeToDoctorFeedback } from "../../services/feedbackService";
import { subscribeToClinic } from "../../services/clinicsService";
import { cloudinaryUrl } from "../../services/imageService";
import { formatDate, formatTime } from "../../utils/dateFormat";

const BANNER_IMAGE = "/images/doctor-banner.png";
const BANNER_FALLBACK = "/images/hero.jpg";
const CHART_COLORS = ["#0f766e", "#14b8a6", "#38bdf8", "#818cf8", "#f59e0b", "#94a3b8"];

const TONES = {
  teal: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  sky: "bg-sky-50 text-sky-600",
  violet: "bg-violet-50 text-violet-600",
  rose: "bg-rose-50 text-rose-600",
  red: "bg-red-50 text-red-600",
  slate: "bg-slate-100 text-slate-600",
};

// ---------- دوال مساعدة ----------

const norm = (s) =>
  (s ?? "")
    .trim()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");

const ms = (t) => t?.toMillis?.() ?? null;

function todayStr() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function ageOf(birthDate) {
  if (!birthDate) return "";
  const b = new Date(birthDate);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return Number.isNaN(age) ? "" : age;
}

const rtf = new Intl.RelativeTimeFormat("ar", { numeric: "auto" });
function timeAgo(t) {
  const diff = (t - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 60) return "الآن";
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}

// ---------- مكونات صغيرة ----------

// صورة البانر: بتجرب doctor-banner.png، وبعدين hero.jpg، ولو مفيش بتختفي
function BannerImage() {
  const [src, setSrc] = useState(BANNER_IMAGE);
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <img
      src={src}
      alt=""
      className="absolute bottom-0 left-0 hidden h-full w-1/2 object-cover object-center sm:block"
      onError={() => {
        if (src === BANNER_IMAGE) setSrc(BANNER_FALLBACK);
        else setHidden(true);
      }}
    />
  );
}

function Card({ title, action, children, className }) {
  return (
    <section className={clsx("rounded-2xl bg-surface p-5 shadow-sm", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-bold text-slate-800">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function SeeAll({ to, children = "عرض الكل" }) {
  return (
    <Link to={to} className="text-sm font-semibold text-primary hover:underline">
      {children}
    </Link>
  );
}

function StatCard({ icon: Icon, tone, label, value, to }) {
  const body = (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-sm transition-shadow hover:shadow-md">
      <span
        className={clsx(
          "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
          TONES[tone]
        )}
      >
        <Icon size={22} />
      </span>
      <div>
        <p className="text-2xl font-bold leading-none text-slate-800">{value}</p>
        <p className="mt-1 text-xs text-slate-500">{label}</p>
      </div>
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

function RingCard({ percent, loading }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface p-4 shadow-sm">
      <div
        className="relative h-14 w-14 shrink-0 rounded-full"
        style={{
          background: `conic-gradient(#0f766e ${percent}%, #e2e8f0 0)`,
        }}
      >
        <span className="absolute inset-1.5 flex items-center justify-center rounded-full bg-white text-xs font-bold text-slate-800">
          {loading ? "–" : `${percent}%`}
        </span>
      </div>
      <div>
        <p className="text-sm font-bold text-slate-800">مشاركة تعليمية</p>
        <p className="text-xs text-slate-500">حالات وصلت للطلبة</p>
      </div>
    </div>
  );
}

function Donut({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  let acc = 0;
  const stops = data
    .map((d) => {
      const from = (acc / total) * 100;
      acc += d.value;
      return `${d.color} ${from}% ${(acc / total) * 100}%`;
    })
    .join(",");

  return (
    <div
      className="relative h-36 w-36 shrink-0 rounded-full"
      style={{ background: total ? `conic-gradient(${stops})` : "#e2e8f0" }}
    >
      <div className="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-white">
        <span className="text-2xl font-bold text-slate-800">{total}</span>
        <span className="text-xs text-slate-500">حالة</span>
      </div>
    </div>
  );
}

function CaseCard({ item }) {
  const img = item.images?.[0]?.url;
  const age = ageOf(item.birthDate);
  const gender = item.gender === "female" ? "أنثى" : item.gender === "male" ? "ذكر" : "";
  const date = item.createdAt?.toDate?.().toLocaleDateString("ar-EG");

  return (
    <div className="overflow-hidden rounded-xl border border-slate-100 bg-white">
      <div className="aspect-[4/3] bg-slate-100">
        {img ? (
          <img
            src={cloudinaryUrl(img, 400)}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-300">
            <ClipboardList size={32} />
          </div>
        )}
      </div>
      <div className="p-3 text-center">
        <p className="truncate text-sm font-bold text-slate-800">
          {item.patientName || "حالة بدون اسم"}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {[age !== "" ? `${age} سنة` : "", gender].filter(Boolean).join(" - ")}
          {date ? ` • ${date}` : ""}
        </p>
        {item.diagnosis && (
          <span className="mt-2 inline-block max-w-full truncate rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            {item.diagnosis}
          </span>
        )}
        <Link
          to={`/doctor/cases/${item.id}`}
          className="mt-3 block rounded-lg border border-primary/40 py-1.5 text-xs font-semibold text-primary hover:bg-primary-soft"
        >
          عرض الملف
        </Link>
      </div>
    </div>
  );
}

// ---------- الصفحة ----------

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [cases, setCases] = useState(null); // null = جاري التحميل
  const [bookings, setBookings] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [clinic, setClinic] = useState(null);
  const [error, setError] = useState("");

  useEffect(
    () => subscribeToDoctorCases(user.uid, setCases, (e) => setError(e.code ?? e.message)),
    [user.uid]
  );
  useEffect(() => subscribeToAllBookings(setBookings, () => {}), []);
  useEffect(() => subscribeToDoctorFeedback(user.uid, setFeedbacks, () => {}), [user.uid]);
  useEffect(() => subscribeToClinic(user.uid, setClinic, () => {}), [user.uid]);

  const loading = cases === null;
  const list = cases ?? [];

  // ----- إحصائيات الحالات -----
  const stats = useMemo(() => {
    const by = (s) => list.filter((c) => c.status === s).length;
    const nonDraft = list.filter((c) => c.status !== "draft").length;
    const withStudent = list.filter((c) => c.assignedStudentId).length;
    return {
      total: list.length,
      review: by("review"),
      sent: by("sent"),
      accepted: by("accepted"),
      nonDraft,
      percent: nonDraft ? Math.round((withStudent / nonDraft) * 100) : 0,
    };
  }, [list]);

  // ----- الحجوزات -----
  // حجوزات عيادتي: اللي المريض اختار عيادتي (clinicId = uid الدكتور).
  // الحجوزات القديمة من غير clinicId بتتفلتر بالمحافظة عشان ما تضيعش.
  const gov = norm(user.governorate);
  const needsMine = (b) =>
    (b.clinicId ? b.clinicId === user.uid : !gov || norm(b.governorate) === gov) &&
    (!b.doctorId || b.doctorId === user.uid);

  const bookingStats = useMemo(() => {
    const today = todayStr();
    const mine = bookings.filter((b) => b.doctorId === user.uid && b.status === "accepted");
    return {
      requests: bookings.filter(
        (b) => (b.status === "pending" || b.status === "student_declined") && needsMine(b)
      ).length,
      today: mine.filter((b) => b.date === today).length,
      upcoming: mine
        .filter((b) => (b.date ?? "") >= today)
        .sort((a, b) =>
          `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
        )
        .slice(0, 5),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookings, user.uid, gov]);

  // ----- توزيع التخصصات -----
  const specialties = useMemo(() => {
    const counts = {};
    list.forEach((c) => {
      const key = c.specialty || "غير محدد";
      counts[key] = (counts[key] ?? 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, 5);
    const rest = sorted.slice(5).reduce((s, [, n]) => s + n, 0);
    if (rest) top.push(["أخرى", rest]);
    return top.map(([label, value], i) => ({
      label,
      value,
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));
  }, [list]);

  // ----- إحصائيات آخر 6 شهور -----
  const months = useMemo(() => {
    const now = new Date();
    const slots = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      return {
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleDateString("ar-EG", { month: "short" }),
        added: 0,
        accepted: 0,
      };
    });
    list.forEach((c) => {
      const d = c.createdAt?.toDate?.() ?? now;
      const slot = slots.find((s) => s.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (!slot) return;
      slot.added++;
      if (c.status === "accepted") slot.accepted++;
    });
    return slots;
  }, [list]);
  const maxBar = Math.max(1, ...months.map((m) => m.added));

  // ----- الأنشطة الأخيرة -----
  const activity = useMemo(() => {
    const items = [];

    bookings.forEach((b) => {
      if (b.status === "pending" && needsMine(b)) {
        items.push({
          id: `bp-${b.id}`, icon: CalendarDays, tone: "sky",
          text: `طلب حجز جديد من ${b.patientName || "مريض"}`, at: ms(b.createdAt),
        });
      }
      if (b.doctorId === user.uid && b.studentRespondedAt) {
        const ok = b.status === "accepted";
        items.push({
          id: `br-${b.id}`, icon: ok ? CheckCircle2 : XCircle, tone: ok ? "teal" : "red",
          text: `الطالب ${b.studentName || ""} ${ok ? "قبل" : "رفض"} حجز ${b.patientName || "مريض"}`,
          at: ms(b.studentRespondedAt),
        });
      }
    });

    list.forEach((c) => {
      if (!c.respondedAt) return;
      const ok = c.status === "accepted";
      if (!ok && c.status !== "rejected") return;
      items.push({
        id: `c-${c.id}`, icon: ok ? CheckCircle2 : XCircle, tone: ok ? "teal" : "red",
        text: `الطالب ${c.assignedStudentName || ""} ${ok ? "قبل" : "رفض"} حالة ${c.patientName || ""}`,
        at: ms(c.respondedAt),
      });
    });

    feedbacks.forEach((f) => {
      const complaint = f.type === "complaint";
      items.push({
        id: `f-${f.id}`, icon: MessageSquare, tone: complaint ? "red" : "violet",
        text: `${complaint ? "شكوى" : "رأي"} جديد من ${f.patientName || "مريض"}`,
        at: ms(f.createdAt),
      });
    });

    return items
      .filter((i) => i.at)
      .sort((a, b) => b.at - a.at)
      .slice(0, 6);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookings, list, feedbacks, user.uid, gov]);

  const v = (n) => (loading ? "–" : n);

  return (
    <div className="mx-auto max-w-7xl">
      {error && (
        <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في تحميل البيانات ({error})
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
        {/* ============ العمود الرئيسي ============ */}
        <div className="flex min-w-0 flex-col gap-6">
          {/* البانر: النص على نص، والصورة على النص التاني */}
          <section className="relative min-h-[14rem] overflow-hidden rounded-3xl bg-gradient-to-l from-primary-soft to-white p-6 shadow-sm sm:min-h-[20rem] sm:p-10">
            <div className="relative z-10 sm:w-1/2">
              <h1 className="text-2xl font-extrabold text-slate-800 sm:text-4xl">
                مرحباً د. {user.fullName ?? ""}
              </h1>
              <p className="mt-3 text-lg font-semibold text-slate-700">
                إدارة مرضاك وتتبع الحالات بكل سهولة
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {clinic?.clinicName
                  ? `عيادة ${clinic.clinicName}`
                  : "راجع الحجوزات ووزعها على طلابك، وأضف حالات جديدة."}
              </p>
              <Link
                to="/doctor/cases/new"
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white hover:bg-primary-dark"
              >
                <Plus size={16} />
                إضافة حالة جديدة
              </Link>
            </div>

            {/* أيقونة بديلة لو مفيش صورة */}
            <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 items-center justify-center text-primary/20 sm:flex">
              <ToothIcon size={160} />
            </div>

            {/* حطي الصورة في public/images/doctor-banner.png، ولو مش موجودة بيجرب hero.jpg */}
            <BannerImage />
          </section>

          {/* الإحصائيات */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <StatCard icon={ClipboardList} tone="teal" label="إجمالي الحالات" value={v(stats.total)} to="/doctor/cases" />
            <StatCard icon={Clock} tone="amber" label="قيد المراجعة" value={v(stats.review)} to="/doctor/cases/review" />
            <StatCard icon={Send} tone="sky" label="مرسلة للطلبة" value={v(stats.sent)} to="/doctor/cases" />
            <StatCard icon={CalendarCheck} tone="violet" label="مواعيد اليوم" value={v(bookingStats.today)} to="/doctor/appointments" />
            <StatCard icon={Inbox} tone="rose" label="طلبات حجز تحتاج قرارك" value={bookingStats.requests} to="/doctor/appointments" />
            <RingCard percent={stats.percent} loading={loading} />
          </div>

          {/* أحدث الحالات */}
          <Card title="أحدث الحالات المضافة" action={<SeeAll to="/doctor/cases" />}>
            {!loading && list.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-500">
                لسه مفيش حالات. ابدأ بإضافة أول حالة.
              </p>
            )}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {list.slice(0, 6).map((c) => (
                <CaseCard key={c.id} item={c} />
              ))}
            </div>
          </Card>

          {/* الرسوم */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card title="توزيع الحالات حسب التخصص">
              <div className="flex flex-wrap items-center justify-center gap-5">
                <Donut data={specialties} />
                <ul className="flex flex-col gap-2 text-sm">
                  {specialties.length === 0 && (
                    <li className="text-slate-400">لا توجد بيانات</li>
                  )}
                  {specialties.map((s) => (
                    <li key={s.label} className="flex items-center gap-2 text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                      <span>{s.label}</span>
                      <span className="font-semibold text-slate-800">{s.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>

            <Card title="إحصائيات شهرية">
              <div className="mb-3 flex gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-primary" /> حالات جديدة
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-teal-300" /> مقبولة
                </span>
              </div>
              <div className="flex h-40 items-end justify-between gap-2">
                {months.map((m) => (
                  <div key={m.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <div className="flex h-full w-full items-end justify-center gap-1">
                      <div
                        className="w-2.5 rounded-t bg-primary"
                        style={{ height: m.added ? `${Math.max((m.added / maxBar) * 100, 6)}%` : "2px" }}
                        title={`${m.added} حالة`}
                      />
                      <div
                        className="w-2.5 rounded-t bg-teal-300"
                        style={{ height: m.accepted ? `${Math.max((m.accepted / maxBar) * 100, 6)}%` : "2px" }}
                        title={`${m.accepted} مقبولة`}
                      />
                    </div>
                    <span className="text-[11px] text-slate-500">{m.label}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* حالات تعليمية */}
          <Card className="bg-gradient-to-l from-primary-soft to-white">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-primary shadow-sm">
                  <GraduationCap size={24} />
                </span>
                <div>
                  <p className="font-bold text-slate-800">حالات تعليمية للطلاب</p>
                  <p className="text-sm text-slate-500">
                    {v(stats.nonDraft)} حالة جاهزة أو متداولة
                  </p>
                </div>
              </div>
              <div className="flex gap-3 text-center text-sm">
                {[
                  ["جاهزة للإرسال", stats.review],
                  ["مرسلة", stats.sent],
                  ["مقبولة", stats.accepted],
                ].map(([label, n]) => (
                  <div key={label} className="rounded-xl bg-white px-4 py-2 shadow-sm">
                    <p className="text-lg font-bold text-slate-800">{v(n)}</p>
                    <p className="text-xs text-slate-500">{label}</p>
                  </div>
                ))}
              </div>
              <Link
                to="/doctor/cases"
                className="rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-white"
              >
                إدارة الحالات
              </Link>
            </div>
          </Card>
        </div>

        {/* ============ العمود الجانبي ============ */}
        <aside className="flex min-w-0 flex-col gap-6">
          <Card
            title="معلومات العيادة"
            action={
              <Link
                to="/doctor/settings"
                className="flex items-center gap-1 rounded-lg bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary"
              >
                <Pencil size={12} />
                تعديل
              </Link>
            }
          >
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Building2 size={22} />
                </span>
                <div>
                  <p className="font-bold text-slate-800">{clinic?.clinicName || "—"}</p>
                  <p className="text-xs text-slate-500">د. {user.fullName}</p>
                </div>
              </div>
              <p className="flex items-center gap-2 text-slate-600">
                <MapPin size={15} className="shrink-0 text-primary" />
                {[clinic?.governorate, clinic?.city].filter(Boolean).join("، ") || "—"}
              </p>
              {clinic?.address && (
                <p className="pr-6 text-xs text-slate-500">{clinic.address}</p>
              )}
              {clinic?.university && (
                <p className="flex items-center gap-2 text-slate-600">
                  <GraduationCap size={15} className="shrink-0 text-primary" />
                  {clinic.university}
                </p>
              )}
            </div>
          </Card>

          <Link
            to="/doctor/cases/new"
            className="flex items-center justify-center gap-2 rounded-2xl bg-primary py-3 font-bold text-white shadow-sm hover:bg-primary-dark"
          >
            <Plus size={18} />
            إضافة حالة جديدة
          </Link>

          <Card title="المواعيد القادمة" action={<SeeAll to="/doctor/appointments" />}>
            {bookingStats.upcoming.length === 0 ? (
              <p className="py-3 text-center text-sm text-slate-500">
                مفيش مواعيد قادمة.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {bookingStats.upcoming.map((b) => (
                  <li key={b.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                    <span className="min-w-[3.5rem] rounded-lg bg-white px-2 py-1 text-center text-xs font-bold text-slate-700 shadow-sm">
                      {formatTime(b.time) || "—"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1 truncate text-sm font-semibold text-slate-800">
                        <User size={13} className="shrink-0 text-primary" />
                        {b.patientName || "—"}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {b.date === todayStr() ? "اليوم" : formatDate(b.date)}
                        {b.studentName ? ` • ${b.studentName}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="الإشعارات والأنشطة الأخيرة">
            {activity.length === 0 ? (
              <p className="flex items-center justify-center gap-2 py-3 text-sm text-slate-500">
                <Bell size={16} />
                مفيش أنشطة لسه.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {activity.map(({ id, icon: Icon, tone, text, at }) => (
                  <li key={id} className="flex items-start gap-3">
                    <span
                      className={clsx(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                        TONES[tone]
                      )}
                    >
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm text-slate-700">{text}</p>
                      <p className="text-xs text-slate-400">{timeAgo(at)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}