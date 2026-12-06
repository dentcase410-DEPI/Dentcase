import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Clock, MapPin, Phone, User } from "lucide-react";
import clsx from "clsx";
import useAuth from "../../hooks/useAuth";
import { subscribeToStudentBookings } from "../../services/studentBookingsService";
import { BOOKING_STATUS } from "../../constants/bookingStatus";
import { formatDate, formatTime, sessionPassed } from "../../utils/dateFormat";

function SessionCard({ booking, done }) {
  return (
    <div className={clsx("rounded-2xl bg-surface p-5 shadow-sm", done && "opacity-75")}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 font-bold text-slate-800">
          <CalendarDays size={18} className="text-primary" />
          {formatDate(booking.date)}
          <span className="flex items-center gap-1 text-sm font-semibold text-slate-500">
            <Clock size={14} />
            {formatTime(booking.time)}
          </span>
        </div>
        <span
          className={clsx(
            "shrink-0 rounded-full px-3 py-1 text-xs font-semibold",
            done ? "bg-slate-100 text-slate-600" : "bg-emerald-50 text-emerald-700"
          )}
        >
          {done ? "انتهت" : "قادمة"}
        </span>
      </div>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div className="flex items-center gap-2 text-slate-700">
          <User size={16} className="text-primary" />
          <span className="font-semibold">{booking.patientName || "—"}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <Phone size={16} className="text-primary" />
          <span className="font-semibold" dir="ltr">{booking.phone || "—"}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <MapPin size={16} className="text-primary" />
          <span>{booking.governorate || "—"}</span>
        </div>
        <div className="text-slate-500">
          الدكتور:{" "}
          <span className="font-semibold text-slate-700">{booking.doctorName || "—"}</span>
        </div>
      </dl>

      {booking.complaint && (
        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          <span className="font-semibold">شكوى المريض: </span>
          {booking.complaint}
        </p>
      )}

      <div className="mt-3">
        <Link
          to={`/student/bookings/${booking.id}`}
          className="text-sm font-semibold text-primary underline"
        >
          عرض التفاصيل
        </Link>
      </div>
    </div>
  );
}

export default function Schedule() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState(null); // null = جاري التحميل
  const [error, setError] = useState("");

  useEffect(
    () =>
      subscribeToStudentBookings(user.uid, setBookings, (err) =>
        setError(err.code ?? err.message)
      ),
    [user.uid]
  );

  const { waiting, upcoming, past } = useMemo(() => {
    const list = bookings ?? [];
    const accepted = list.filter((b) => b.status === BOOKING_STATUS.ACCEPTED);
    return {
      waiting: list.filter((b) => b.status === BOOKING_STATUS.AWAITING_STUDENT).length,
      upcoming: accepted.filter((b) => !sessionPassed(b)),
      past: accepted.filter((b) => sessionPassed(b)).reverse(),
    };
  }, [bookings]);

  const empty = !upcoming.length && !past.length;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">جدول المواعيد</h1>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في تحميل المواعيد ({error})
        </p>
      )}
      {!error && bookings === null && <p className="text-slate-500">جاري التحميل...</p>}

      {waiting > 0 && (
        <Link
          to="/student/cases"
          className="mb-5 block rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-800 hover:bg-amber-100"
        >
          عندك {waiting} طلب حجز مستني ردك في "الحالات المتاحة"
        </Link>
      )}

      {bookings && empty && (
        <div className="rounded-2xl bg-surface p-8 text-center text-slate-500 shadow-sm">
          مفيش مواعيد مقبولة لسه. المواعيد اللي تقبليها بتظهر هنا.
        </div>
      )}

      {upcoming.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 font-bold text-slate-700">القادمة ({upcoming.length})</h2>
          <div className="flex flex-col gap-4">
            {upcoming.map((b) => (
              <SessionCard key={b.id} booking={b} />
            ))}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h2 className="mb-3 font-bold text-slate-700">السابقة ({past.length})</h2>
          <div className="flex flex-col gap-4">
            {past.map((b) => (
              <SessionCard key={b.id} booking={b} done />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}