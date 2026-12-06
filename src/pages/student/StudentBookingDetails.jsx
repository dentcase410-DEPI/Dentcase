import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, CalendarDays, Clock, MapPin, Phone, User } from "lucide-react";
import Button from "../../components/ui/Button";
import { BOOKING_STATUS } from "../../constants/bookingStatus";
import {
  respondToBooking,
  subscribeToBooking,
} from "../../services/studentBookingsService";
import { formatDate, formatTime } from "../../utils/dateFormat";

export default function StudentBookingDetails() {
  const { id } = useParams();
  const [booking, setBooking] = useState(undefined); // undefined = تحميل، null = مش موجود
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    setBooking(undefined);
    setError("");
    return subscribeToBooking(id, setBooking, (e) => setError(e.code ?? e.message));
  }, [id]);

  const respond = async (accept) => {
    setBusy(accept ? "accept" : "decline");
    setActionError("");
    try {
      await respondToBooking(id, accept);
    } catch (err) {
      setActionError(`حصل خطأ (${err.code ?? err.message})`);
    }
    setBusy("");
  };

const back = (
  <Link
    to="/student/my-cases"
    className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-primary"
  >
    <ArrowRight size={16} />
    حالاتي
  </Link>
);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="mb-4">{back}</div>
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          الحجز ده مش متاح ليك أو مش موجود ({error})
        </p>
      </div>
    );
  }
  if (booking === undefined) return <p className="text-slate-500">جاري التحميل...</p>;
  if (booking === null) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="mb-4">{back}</div>
        <p className="text-slate-500">الحجز مش موجود.</p>
      </div>
    );
  }

  const awaiting = booking.status === BOOKING_STATUS.AWAITING_STUDENT;
  const accepted = booking.status === BOOKING_STATUS.ACCEPTED;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4">{back}</div>

      <div className="rounded-2xl bg-surface p-6 shadow-sm">
        <h1 className="mb-1 text-xl font-bold text-slate-800">طلب حجز مريض</h1>
        <p className="mb-4 text-sm text-slate-500">
          مرسل من:{" "}
          <span className="font-semibold text-slate-700">{booking.doctorName || "—"}</span>
        </p>

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-slate-700">
            <CalendarDays size={16} className="text-primary" />
            <span className="font-semibold">{formatDate(booking.date) || "—"}</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-slate-700">
            <Clock size={16} className="text-primary" />
            <span className="font-semibold">{formatTime(booking.time) || "—"}</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-slate-700">
            <MapPin size={16} className="text-primary" />
            <span>{booking.governorate || "—"}</span>
          </div>
          {accepted && (
            <>
              <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-slate-700">
                <User size={16} className="text-primary" />
                <span className="font-semibold">{booking.patientName || "—"}</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-slate-700">
                <Phone size={16} className="text-primary" />
                <span className="font-semibold" dir="ltr">{booking.phone || "—"}</span>
              </div>
            </>
          )}
        </dl>

        {booking.complaint && (
          <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
            <span className="font-semibold">شكوى المريض: </span>
            {booking.complaint}
          </p>
        )}

        {awaiting && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="mb-3 text-xs text-slate-400">
              اسم المريض ورقمه بيظهروا بعد قبول الحجز.
            </p>
            <div className="flex gap-3">
              <Button loading={busy === "accept"} onClick={() => respond(true)}>
                قبول الحجز
              </Button>
              <Button
                variant="outline"
                loading={busy === "decline"}
                onClick={() => respond(false)}
              >
                رفض
              </Button>
            </div>
          </div>
        )}

        {accepted && (
          <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
            قبلتي الحجز ده، وهتلاقيه في "جدول المواعيد".
          </p>
        )}

        {booking.status === BOOKING_STATUS.STUDENT_DECLINED && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            رفضتي الحجز ده.
          </p>
        )}

        {actionError && <p className="mt-3 text-sm text-red-600">{actionError}</p>}
      </div>
    </div>
  );
}