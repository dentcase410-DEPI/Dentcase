import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ClipboardList,
  MessageSquare,
  Plus,
  Star,
} from "lucide-react";
import StatCard from "../../components/common/StatCard";
import StarRating from "../../components/feedback/StarRating";
import { ToothIcon } from "../../components/common/Logo";
import useAuth from "../../hooks/useAuth";
import { CASE_STATUS } from "../../constants/caseStatus";
import { BOOKING_STATUS } from "../../constants/bookingStatus";
import { subscribeToDoctorFeedback } from "../../services/feedbackService";
import {
  subscribeToDoctorBookingsForReport,
  subscribeToDoctorCasesForReport,
} from "../../services/reportsService";

const BANNER_IMAGE = "/images/reports.png";
const BANNER_FALLBACK = "/images/hero.jpg";

// صورة البانر: بتجرب reports.png، وبعدين hero.jpg، ولو مفيش بتختفي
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

function Bar({ label, value, total, color }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-slate-700">{label}</span>
        <span className="font-semibold text-slate-800">
          {value}{" "}
          <span className="text-xs font-normal text-slate-400" dir="ltr">
            ({pct}%)
          </span>
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function EmptyBox({ text, to, action }) {
  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <ToothIcon size={26} />
      </span>
      <p className="text-sm text-slate-500">{text}</p>
      {to && (
        <Link
          to={to}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          <Plus size={15} />
          {action}
        </Link>
      )}
    </div>
  );
}

export default function Reports() {
  const { user } = useAuth();
  const [cases, setCases] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [feedbacks, setFeedbacks] = useState(null);
  const [error, setError] = useState("");

  const onErr = (e) => setError(e.code ?? e.message);

  useEffect(
    () => subscribeToDoctorCasesForReport(user.uid, setCases, onErr),
    [user.uid]
  );
  useEffect(
    () => subscribeToDoctorBookingsForReport(user.uid, setBookings, onErr),
    [user.uid]
  );
  useEffect(
    () => subscribeToDoctorFeedback(user.uid, setFeedbacks, onErr),
    [user.uid]
  );

  const loading = !error && (cases === null || bookings === null || feedbacks === null);

  const report = useMemo(() => {
    const cs = cases ?? [];
    const bs = bookings ?? [];
    const fs = feedbacks ?? [];

    const sent = cs.filter((c) => c.status === CASE_STATUS.SENT).length;
    const accepted = cs.filter((c) => c.status === CASE_STATUS.ACCEPTED).length;
    const rejected = cs.filter((c) => c.status === CASE_STATUS.REJECTED).length;
    const drafts = cs.length - sent - accepted - rejected;
    const answered = accepted + rejected;

    const bookingCount = (s) => bs.filter((b) => b.status === s).length;

    const rated = fs.filter((f) => f.rating);
    const avgRating = rated.length
      ? rated.reduce((sum, f) => sum + f.rating, 0) / rated.length
      : 0;
    const complaints = fs.filter((f) => f.type === "complaint").length;

    // أداء كل طالب (من الحجوزات والآراء)
    const map = new Map();
    const entry = (id, name) => {
      if (!map.has(id)) {
        map.set(id, { id, name: name || "—", sessions: 0, ratings: [], complaints: 0 });
      }
      return map.get(id);
    };
    bs.filter((b) => b.studentId && b.status === BOOKING_STATUS.ACCEPTED).forEach((b) => {
      entry(b.studentId, b.studentName).sessions += 1;
    });
    fs.forEach((f) => {
      if (!f.studentId) return;
      const e = entry(f.studentId, f.studentName);
      if (f.rating) e.ratings.push(f.rating);
      if (f.type === "complaint") e.complaints += 1;
    });
    const students = [...map.values()]
      .map((s) => ({
        ...s,
        avg: s.ratings.length
          ? s.ratings.reduce((a, b) => a + b, 0) / s.ratings.length
          : 0,
      }))
      .sort((a, b) => b.sessions - a.sessions);

    return {
      total: cs.length,
      drafts,
      sent,
      accepted,
      rejected,
      acceptRate: answered ? Math.round((accepted / answered) * 100) : null,
      bookings: {
        total: bs.length,
        awaiting: bookingCount(BOOKING_STATUS.AWAITING_STUDENT),
        accepted: bookingCount(BOOKING_STATUS.ACCEPTED),
        declined: bookingCount(BOOKING_STATUS.STUDENT_DECLINED),
        rejected: bookingCount(BOOKING_STATUS.REJECTED),
      },
      avgRating,
      ratedCount: rated.length,
      feedbackCount: fs.length,
      complaints,
      students,
    };
  }, [cases, bookings, feedbacks]);

  const v = (x) => (loading ? "—" : x);

  return (
    <div className="mx-auto max-w-4xl">
      {/* البانر */}
      <section className="relative mb-6 min-h-[11rem] overflow-hidden rounded-3xl bg-gradient-to-l from-primary-soft to-white p-6 shadow-sm sm:min-h-[14rem] sm:p-10">
        <div className="relative z-10 sm:w-1/2">
          <h1 className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
            التقارير
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            ملخص الحالات والحجوزات وآراء المرضى في عيادتك، وأداء كل طالب.
          </p>
        </div>

        {/* أيقونة بديلة لو مفيش صورة */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 items-center justify-center text-primary/20 sm:flex">
          <ToothIcon size={120} />
        </div>

        <BannerImage />
      </section>

      {error && (
        <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في تحميل التقارير ({error})
        </p>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="إجمالي الحالات" value={v(report.total)} icon={ClipboardList} tone="bg-sky-50 text-sky-700" />
        <StatCard
          label="نسبة قبول الحالات"
          value={v(report.acceptRate === null ? "—" : `${report.acceptRate}%`)}
          icon={CheckCircle2}
          tone="bg-emerald-50 text-emerald-700"
        />
        <StatCard
          label="متوسط التقييم"
          value={v(report.ratedCount ? report.avgRating.toFixed(1) : "—")}
          icon={Star}
          tone="bg-amber-50 text-amber-700"
        />
        <StatCard label="الشكاوى" value={v(report.complaints)} icon={MessageSquare} tone="bg-red-50 text-red-700" />
      </div>

      {!loading && (
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-surface p-5 shadow-sm">
            <h2 className="mb-4 font-bold text-slate-800">الحالات</h2>
            {report.total === 0 ? (
              <EmptyBox
                text="لسه ما أضفتيش حالات."
                to="/doctor/cases/new"
                action="إضافة حالة"
              />
            ) : (
              <div className="flex flex-col gap-4">
                <Bar label="مسودة" value={report.drafts} total={report.total} color="bg-slate-400" />
                <Bar label="مرسلة (في انتظار الطالب)" value={report.sent} total={report.total} color="bg-sky-500" />
                <Bar label="مقبولة" value={report.accepted} total={report.total} color="bg-emerald-500" />
                <Bar label="مرفوضة" value={report.rejected} total={report.total} color="bg-red-500" />
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-surface p-5 shadow-sm">
            <h2 className="mb-4 font-bold text-slate-800">حجوزات المرضى</h2>
            {report.bookings.total === 0 ? (
              <EmptyBox text="مفيش حجوزات اتعاملت معاها لسه." />
            ) : (
              <div className="flex flex-col gap-4">
                <Bar label="في انتظار الطالب" value={report.bookings.awaiting} total={report.bookings.total} color="bg-sky-500" />
                <Bar label="مقبولة" value={report.bookings.accepted} total={report.bookings.total} color="bg-emerald-500" />
                <Bar label="رفضها طالب" value={report.bookings.declined} total={report.bookings.total} color="bg-amber-500" />
                <Bar label="رفضتها" value={report.bookings.rejected} total={report.bookings.total} color="bg-red-500" />
              </div>
            )}
            <p className="mt-4 text-xs text-slate-400">
              الحجوزات الجديدة اللي لسه ما اتخذتش فيها قرار بتظهر في صفحة المواعيد.
            </p>
          </div>
        </div>
      )}

      {!loading && (
        <div className="rounded-2xl bg-surface p-5 shadow-sm">
          <h2 className="mb-4 font-bold text-slate-800">أداء الطلبة</h2>
          {report.students.length === 0 ? (
            <EmptyBox text="لسه مفيش جلسات مقبولة أو آراء من المرضى." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500">
                    <th className="py-2 text-start font-semibold">الطالب</th>
                    <th className="py-2 text-start font-semibold">جلسات مقبولة</th>
                    <th className="py-2 text-start font-semibold">التقييم</th>
                    <th className="py-2 text-start font-semibold">شكاوى</th>
                  </tr>
                </thead>
                <tbody>
                  {report.students.map((s, i) => (
                    <tr key={s.id} className="border-b border-slate-50 last:border-0">
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">
                            {s.name.trim().charAt(0) || "?"}
                          </span>
                          <span className="font-semibold text-slate-800">{s.name}</span>
                          {i === 0 && s.sessions > 0 && (
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                              الأكثر جلسات
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 font-semibold text-slate-700">{s.sessions}</td>
                      <td className="py-3">
                        {s.ratings.length ? (
                          <div className="flex items-center gap-2">
                            <StarRating value={Math.round(s.avg)} size={14} />
                            <span className="text-xs text-slate-500" dir="ltr">
                              {s.avg.toFixed(1)} ({s.ratings.length})
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className={s.complaints ? "py-3 font-semibold text-red-600" : "py-3 text-slate-700"}>
                        {s.complaints}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {loading && <p className="text-slate-500">جاري التحميل...</p>}
    </div>
  );
}