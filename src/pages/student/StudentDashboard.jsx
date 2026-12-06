import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  Clock,
  GraduationCap,
  Inbox,
  MapPin,
  XCircle,
} from "lucide-react";
import StatCard from "../../components/common/StatCard";
import { ToothIcon } from "../../components/common/Logo";
import useAuth from "../../hooks/useAuth";
import { CASE_STATUS } from "../../constants/caseStatus";
import { BOOKING_STATUS } from "../../constants/bookingStatus";
import { subscribeToStudentCases } from "../../services/casesService";
import { subscribeToStudentBookings } from "../../services/studentBookingsService";
import { cloudinaryUrl } from "../../services/imageService";
import { formatDate, formatTime, sessionPassed } from "../../utils/dateFormat";

// أول صورة في الحالة (بتدعم لو الصور مخزنة كروابط أو كـ { url })
const firstImage = (images) => {
  const img = Array.isArray(images) ? images[0] : null;
  const url = typeof img === "string" ? img : img?.url;
  return url ? cloudinaryUrl(url, 600) : "";
};

function OfferCard({ offer }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-surface shadow-sm">
      <div className="relative h-32 bg-primary-soft">
        {offer.image ? (
          <img
            src={offer.image}
            alt={offer.title}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-primary/40">
            <ToothIcon size={48} />
          </div>
        )}
        <span className="absolute right-2 top-2 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-white">
          {offer.badge}
        </span>
      </div>

      <div className="p-3">
        <h3 className="truncate font-bold text-slate-800">{offer.title}</h3>
        {offer.meta && (
          <p className="mt-0.5 truncate text-xs text-slate-500">{offer.meta}</p>
        )}
        {offer.place && (
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
            <MapPin size={12} />
            {offer.place}
          </p>
        )}
        {offer.extra && (
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
            <Clock size={12} />
            {offer.extra}
          </p>
        )}
        <Link
          to={offer.to}
          className="mt-3 block rounded-lg border border-slate-200 py-1.5 text-center text-sm font-semibold text-slate-700 hover:border-primary hover:text-primary"
        >
          عرض التفاصيل
        </Link>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [cases, setCases] = useState(null); // null = جاري التحميل
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  useEffect(
    () =>
      subscribeToStudentCases(user.uid, setCases, (err) =>
        setError(err.code ?? err.message)
      ),
    [user.uid]
  );
  useEffect(
    () =>
      subscribeToStudentBookings(user.uid, setBookings, (err) =>
        setError(err.code ?? err.message)
      ),
    [user.uid]
  );

  const loading = !error && (cases === null || bookings === null);

  const data = useMemo(() => {
    const cs = cases ?? [];
    const bs = bookings ?? [];

    const pendingCases = cs.filter((c) => c.status === CASE_STATUS.SENT);
    const bookingReqs = bs.filter((b) => b.status === BOOKING_STATUS.AWAITING_STUDENT);
    const acceptedBookings = bs.filter((b) => b.status === BOOKING_STATUS.ACCEPTED);

    const offers = [
      ...pendingCases.map((c) => ({
        key: `case_${c.id}`,
        badge: c.specialty || "حالة",
        title: c.diagnosis || "حالة جديدة",
        meta: c.doctorName && `د. ${c.doctorName}`,
        place: [c.governorate, c.city].filter(Boolean).join(" - "),
        extra: "",
        image: firstImage(c.images),
        to: `/student/cases/${c.id}`,
      })),
      ...bookingReqs.map((b) => ({
        key: `booking_${b.id}`,
        badge: "حجز مريض",
        title: b.complaint || "طلب حجز",
        meta: b.doctorName && `د. ${b.doctorName}`,
        place: b.governorate,
        extra: [formatDate(b.date), formatTime(b.time)].filter(Boolean).join(" - "),
        image: "",
        to: `/student/bookings/${b.id}`,
      })),
    ];

    return {
      offers,
      waiting: offers.length,
      accepted:
        cs.filter((c) => c.status === CASE_STATUS.ACCEPTED).length +
        acceptedBookings.length,
      declined:
        cs.filter((c) => c.status === CASE_STATUS.REJECTED).length +
        bs.filter((b) => b.status === BOOKING_STATUS.STUDENT_DECLINED).length,
      upcoming: acceptedBookings.filter((b) => !sessionPassed(b)),
    };
  }, [cases, bookings]);

  const v = (x) => (loading ? "—" : x);

  return (
    <div className="mx-auto max-w-6xl">
      {error && (
        <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في تحميل البيانات ({error})
        </p>
      )}

      {/* بانر الترحيب: النص على نص، والصورة على النص التاني */}
      <section className="relative mb-6 min-h-[14rem] overflow-hidden rounded-3xl bg-gradient-to-l from-primary-soft to-white p-6 shadow-sm sm:min-h-[22rem] sm:p-10">
        <div className="relative z-10 sm:w-1/2">
          <h1 className="text-2xl font-extrabold text-slate-800 sm:text-4xl">
            مرحباً {user.fullName ?? ""}!
          </h1>
          <p className="mt-3 text-lg font-semibold text-slate-700">
            اكتشفي حالات حقيقية وتعلّمي من الخبرة العملية
          </p>
          <p className="mt-1 text-sm text-slate-500">
            اختاري الحالات المناسبة لتخصصك ومستواك الدراسي.
          </p>
          <Link
            to="/student/cases"
            className="mt-5 inline-block rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white hover:opacity-90"
          >
            الحالات المتاحة
          </Link>
        </div>

        {/* الأيقونات البديلة (بتظهر لو مفيش صورة) */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 items-center justify-center gap-4 text-primary/20 sm:flex">
          <GraduationCap size={180} />
          <ToothIcon size={140} />
        </div>

        {/* حطي الصورة في public/images/student-banner.png (PNG بخلفية شفافة) */}
        <img
          src="/images/student-banner.png"
          alt=""
          className="absolute bottom-0 left-0 hidden h-full w-1/2 object-contain object-bottom sm:block"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </section>

      {/* الإحصائيات */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="مستنية ردك" value={v(data.waiting)} icon={Inbox} tone="bg-sky-50 text-sky-700" />
        <StatCard label="مقبولة" value={v(data.accepted)} icon={CheckCircle2} tone="bg-emerald-50 text-emerald-700" />
        <StatCard label="رفضتيها" value={v(data.declined)} icon={XCircle} tone="bg-red-50 text-red-700" />
        <StatCard label="مواعيد قادمة" value={v(data.upcoming.length)} icon={CalendarDays} tone="bg-amber-50 text-amber-700" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* حالات متاحة */}
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-slate-800">
              <ToothIcon size={20} className="text-primary" />
              حالات متاحة ليكي
            </h2>
            <Link to="/student/cases" className="text-sm font-semibold text-primary">
              عرض الكل
            </Link>
          </div>

          {loading && <p className="text-sm text-slate-500">جاري التحميل...</p>}
          {!loading && data.offers.length === 0 && (
            <div className="rounded-2xl bg-surface p-8 text-center text-sm text-slate-500 shadow-sm">
              مفيش حالات أو حجوزات جديدة دلوقتي.
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {data.offers.slice(0, 4).map((o) => (
              <OfferCard key={o.key} offer={o} />
            ))}
          </div>
        </section>

        {/* المواعيد القادمة */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-slate-800">
              <CalendarDays size={20} className="text-primary" />
              المواعيد القادمة
            </h2>
            <Link to="/student/schedule" className="text-sm font-semibold text-primary">
              عرض الكل
            </Link>
          </div>

          {!loading && data.upcoming.length === 0 && (
            <div className="rounded-2xl bg-surface p-6 text-center text-sm text-slate-500 shadow-sm">
              مفيش مواعيد قادمة.
            </div>
          )}

          <div className="flex flex-col gap-3">
            {data.upcoming.slice(0, 3).map((b) => (
              <Link
                key={b.id}
                to={`/student/bookings/${b.id}`}
                className="flex items-center justify-between gap-3 rounded-2xl bg-surface p-4 shadow-sm hover:ring-1 hover:ring-primary/40"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-800">
                    {b.complaint || "جلسة"}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {[formatDate(b.date), formatTime(b.time)].filter(Boolean).join(" - ")}
                  </p>
                  {b.doctorName && (
                    <p className="mt-0.5 truncate text-xs text-slate-400">
                      د. {b.doctorName}
                    </p>
                  )}
                </div>
                <ChevronLeft size={18} className="shrink-0 text-slate-400" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}