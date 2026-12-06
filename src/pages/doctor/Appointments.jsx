import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock, GraduationCap, MapPin, Phone, User } from "lucide-react";
import clsx from "clsx";
import Button from "../../components/ui/Button";
import useAuth from "../../hooks/useAuth";
import { BOOKING_STATUS } from "../../constants/bookingStatus";
import {
  subscribeToAllBookings,
  subscribeToClinicStudents,
  sendBookingToStudent,
  rejectBooking,
} from "../../services/bookingService";
import { formatDate, formatTime } from "../../utils/dateFormat";

const { PENDING, AWAITING_STUDENT, STUDENT_DECLINED, ACCEPTED, REJECTED } =
  BOOKING_STATUS;

const TABS = [
  { key: "action", label: "تحتاج قرارك", statuses: [PENDING, STUDENT_DECLINED] },
  { key: "awaiting", label: "في انتظار الطالب", statuses: [AWAITING_STUDENT] },
  { key: "accepted", label: "المقبولة", statuses: [ACCEPTED] },
  { key: "rejected", label: "المرفوضة", statuses: [REJECTED] },
];

// توحيد كتابة المحافظة (ى/ي، ة/ه، أ/إ/آ)
const norm = (s) =>
  (s ?? "")
    .trim()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");

function BookingRequest({ booking, doctor, students }) {
  const [mode, setMode] = useState(null); // null | "send" | "reject"
  const [studentId, setStudentId] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const needsAction =
    booking.status === PENDING || booking.status === STUDENT_DECLINED;
  const declined = booking.status === STUDENT_DECLINED;

  const submit = async () => {
    setError("");
    const base = { doctorId: doctor.uid, doctorName: doctor.fullName ?? "" };

    if (mode === "send") {
      const student = students.find((s) => s.id === studentId);
      if (!student) {
        setError("اختار الطالب");
        return;
      }
      setBusy(true);
      try {
        await sendBookingToStudent(booking.id, {
          ...base,
          studentId: student.id,
          studentName: student.fullName ?? "",
        });
        setMode(null);
        setStudentId("");
      } catch (err) {
        setError(`حصل خطأ (${err.code ?? err.message})`);
      }
      setBusy(false);
      return;
    }

    setBusy(true);
    try {
      await rejectBooking(booking.id, { ...base, reason: reason.trim() });
    } catch (err) {
      setError(`حصل خطأ (${err.code ?? err.message})`);
      setBusy(false);
    }
  };

  return (
    <div
      className={clsx(
        "rounded-2xl bg-surface p-5 shadow-sm",
        declined && "border border-amber-200"
      )}
    >
      {declined && (
        <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          الطالب {booking.studentName} رفض الحجز. اختار طالب تاني لنفس الميعاد.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-700">
        <span className="flex items-center gap-1.5 font-bold text-slate-800">
          <User size={16} className="text-primary" />
          {booking.patientName || "—"}
        </span>
        <span className="flex items-center gap-1.5">
          <Phone size={16} className="text-primary" />
          <span dir="ltr">{booking.phone || "—"}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <MapPin size={16} className="text-primary" />
          {booking.governorate || "—"}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-700">
        <span className="flex items-center gap-1.5">
          <CalendarDays size={16} className="text-primary" />
          {formatDate(booking.date) || "—"}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock size={16} className="text-primary" />
          {formatTime(booking.time) || "—"}
        </span>
        {booking.studentName && !needsAction && (
          <span className="flex items-center gap-1.5">
            <GraduationCap size={16} className="text-primary" />
            {booking.studentName}
          </span>
        )}
      </div>

      {booking.complaint && (
        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          <span className="font-semibold">الشكوى: </span>
          {booking.complaint}
        </p>
      )}

      {booking.status === REJECTED && booking.rejectionReason && (
        <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-600">
          <span className="font-semibold">سبب الرفض: </span>
          {booking.rejectionReason}
        </p>
      )}

      {needsAction && !mode && (
        <div className="mt-4 flex gap-3">
          <Button onClick={() => setMode("send")}>قبول واختيار طالب</Button>
          <Button variant="outline" onClick={() => setMode("reject")}>
            رفض
          </Button>
        </div>
      )}

      {needsAction && mode === "send" && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            الطالب
          </label>
          {students.length === 0 ? (
            <p className="text-sm text-red-600">
              مفيش طلاب مرتبطين بعيادتك لسه.
            </p>
          ) : (
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
            >
              <option value="">اختار طالب...</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName}
                  {s.academicYear ? ` - ${s.academicYear}` : ""}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {needsAction && mode === "reject" && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            سبب الرفض (اختياري)
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="مثال: الحالة محتاجة تخصص تاني"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>
      )}

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {needsAction && mode && (
        <div className="mt-4 flex gap-3">
          <Button
            variant={mode === "reject" ? "danger" : "primary"}
            loading={busy}
            onClick={submit}
          >
            {mode === "send" ? "إرسال للطالب" : "تأكيد الرفض"}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setMode(null);
              setError("");
            }}
          >
            إلغاء
          </Button>
        </div>
      )}
    </div>
  );
}

export default function Appointments() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState(null); // null = جاري التحميل
  const [students, setStudents] = useState([]);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("action");

  useEffect(
    () =>
      subscribeToAllBookings(setBookings, (err) =>
        setError(err.code ?? err.message)
      ),
    []
  );

  useEffect(
    () => subscribeToClinicStudents(user.uid, setStudents, () => {}),
    [user.uid]
  );

  // حجوزات عيادتي: اللي المريض اختار عيادتي (clinicId = uid الدكتور).
  // الحجوزات القديمة من غير clinicId بتتفلتر بالمحافظة عشان ما تضيعش.
  const mine = useMemo(() => {
    const gov = norm(user.governorate);
    return (bookings ?? []).filter(
      (b) =>
        (b.clinicId ? b.clinicId === user.uid : !gov || norm(b.governorate) === gov) &&
        (!b.doctorId || b.doctorId === user.uid)
    );
  }, [bookings, user.governorate, user.uid]);

  const current = TABS.find((t) => t.key === tab);
  const countOf = (t) => mine.filter((b) => t.statuses.includes(b.status)).length;
  const visible = mine.filter((b) => current.statuses.includes(b.status));

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">المواعيد</h1>

      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={clsx(
              "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              tab === t.key
                ? "bg-primary text-white"
                : "bg-white text-slate-600 hover:bg-primary-soft"
            )}
          >
            {t.label} ({countOf(t)})
          </button>
        ))}
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في تحميل الطلبات ({error})
        </p>
      )}

      {!error && bookings === null && (
        <p className="text-slate-500">جاري التحميل...</p>
      )}

      {bookings && visible.length === 0 && (
        <div className="rounded-2xl bg-surface p-8 text-center text-slate-500 shadow-sm">
          مفيش طلبات في التبويب ده.
        </div>
      )}

      <div className="flex flex-col gap-4">
        {visible.map((b) => (
          <BookingRequest key={b.id} booking={b} doctor={user} students={students} />
        ))}
      </div>
    </div>
  );
}