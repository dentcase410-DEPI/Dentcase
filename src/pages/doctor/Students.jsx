import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Star,
} from "lucide-react";
import clsx from "clsx";
import Button from "../../components/ui/Button";
import useAuth from "../../hooks/useAuth";
import { ACADEMIC_YEARS } from "../../constants/academicYears";
import { CASE_STATUS } from "../../constants/caseStatus";
import { BOOKING_STATUS } from "../../constants/bookingStatus";
import {
  decideStudent,
  subscribeToClinicStudents,
  subscribeToJoinRequests,
} from "../../services/studentsService";
import { subscribeToDoctorFeedback } from "../../services/feedbackService";
import {
  subscribeToDoctorBookingsForReport,
  subscribeToDoctorCasesForReport,
} from "../../services/reportsService";
import { getProfileDoc } from "../../services/profileService";
import { cloudinaryUrl } from "../../services/imageService";

const yearLabel = (v) =>
  ACADEMIC_YEARS.find((y) => String(y.value) === String(v))?.label;

function Info({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-2">
      <Icon size={16} className="mt-0.5 shrink-0 text-primary" />
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <div className="break-words text-sm font-semibold text-slate-800">
          {children || "—"}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone = "text-slate-800" }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3 text-center">
      <p className={clsx("text-xl font-bold", tone)}>{value}</p>
      <p className="mt-0.5 text-xs text-slate-500">{label}</p>
    </div>
  );
}

// طلب انضمام طالب جديد للعيادة
function JoinRequest({ student }) {
  const [contact, setContact] = useState(undefined); // undefined = تحميل، null = مش متاح
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getProfileDoc("users", student.id)
      .then((u) => !cancelled && setContact(u ?? null))
      .catch(() => !cancelled && setContact(null));
    return () => {
      cancelled = true;
    };
  }, [student.id]);

  const decide = async (approve) => {
    setBusy(approve ? "approve" : "reject");
    setError("");
    try {
      await decideStudent(student.id, { approve, reason: reason.trim() });
      // الكارت بيختفي لوحده (الحالة بتتغير)
    } catch (err) {
      setError(`تعذر الحفظ (${err.code ?? err.message})`);
      setBusy("");
    }
  };

  return (
    <div className="rounded-2xl border border-amber-200 bg-surface p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="font-bold text-slate-800">{student.fullName}</p>
          <p className="text-xs text-slate-500">طلب انضمام لعيادتك</p>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
          قيد المراجعة
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Info icon={GraduationCap} label="الجامعة">{student.university}</Info>
        <Info icon={GraduationCap} label="الكلية">{student.college}</Info>
        <Info icon={GraduationCap} label="الفرقة الدراسية">
          {yearLabel(student.academicYear)}
        </Info>
        <Info icon={MapPin} label="المحافظة">{student.governorate}</Info>
        <Info icon={Phone} label="رقم الموبايل">
          {contact === undefined ? "جاري التحميل..." : contact?.phone || null}
        </Info>
        <Info icon={Mail} label="الإيميل">
          {contact === undefined ? (
            "جاري التحميل..."
          ) : contact?.email ? (
            <span dir="ltr">{contact.email}</span>
          ) : null}
        </Info>
      </div>

      <h3 className="mb-2 mt-4 text-sm font-bold text-slate-700">صورة الكارنيه</h3>
      {student.idCardUrl ? (
        <a
          href={student.idCardUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="افتح الصورة بالحجم الكامل"
        >
          <img
            src={cloudinaryUrl(student.idCardUrl, 800)}
            alt="كارنيه الجامعة"
            className="max-h-60 w-full rounded-lg border border-slate-200 bg-slate-50 object-contain"
          />
        </a>
      ) : (
        <p className="text-sm text-red-600">مفيش صورة كارنيه مرفوعة.</p>
      )}

      {rejecting && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          <label className="mb-1 block text-sm font-semibold text-slate-700">
            سبب الرفض (اختياري)
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="مثال: صورة الكارنيه غير واضحة"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>
      )}

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-4 flex gap-3">
        {!rejecting ? (
          <>
            <Button loading={busy === "approve"} onClick={() => decide(true)}>
              قبول الطالب
            </Button>
            <Button variant="outline" onClick={() => setRejecting(true)}>
              رفض
            </Button>
          </>
        ) : (
          <>
            <Button variant="danger" loading={busy === "reject"} onClick={() => decide(false)}>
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

function StudentDetails({ student, stats }) {
  const [contact, setContact] = useState(undefined); // undefined = تحميل، null = مش متاح

  useEffect(() => {
    let cancelled = false;
    getProfileDoc("users", student.id)
      .then((u) => !cancelled && setContact(u ?? null))
      .catch(() => !cancelled && setContact(null));
    return () => {
      cancelled = true;
    };
  }, [student.id]);

  return (
    <div className="mt-4 border-t border-slate-100 pt-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Info icon={GraduationCap} label="الجامعة">{student.university}</Info>
        <Info icon={GraduationCap} label="الكلية">{student.college}</Info>
        <Info icon={GraduationCap} label="الفرقة الدراسية">
          {yearLabel(student.academicYear)}
        </Info>
        <Info icon={MapPin} label="المحافظة">{student.governorate}</Info>
        <Info icon={Phone} label="رقم الموبايل">
          {contact === undefined ? (
            "جاري التحميل..."
          ) : contact?.phone ? (
            <a href={`tel:${contact.phone}`} dir="ltr" className="text-primary">
              {contact.phone}
            </a>
          ) : null}
        </Info>
        <Info icon={Mail} label="الإيميل">
          {contact === undefined ? (
            "جاري التحميل..."
          ) : contact?.email ? (
            <a href={`mailto:${contact.email}`} dir="ltr" className="text-primary">
              {contact.email}
            </a>
          ) : null}
        </Info>
      </div>

      {contact === null && (
        <p className="mt-3 text-xs text-red-600">
          تعذر تحميل الإيميل والتليفون. اتأكد إن قواعد Firestore الجديدة اتنشرت.
        </p>
      )}

      <h3 className="mb-2 mt-5 text-sm font-bold text-slate-700">النشاط</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="جلسات مقبولة" value={stats.sessions} tone="text-emerald-700" />
        <Stat label="حالات مقبولة" value={stats.casesAccepted} tone="text-emerald-700" />
        <Stat
          label="متوسط التقييم"
          value={stats.ratings ? stats.avg.toFixed(1) : "—"}
          tone="text-amber-700"
        />
        <Stat
          label="شكاوى"
          value={stats.complaints}
          tone={stats.complaints ? "text-red-600" : "text-slate-800"}
        />
      </div>
      <p className="mt-3 text-xs text-slate-500">
        في انتظار رده: {stats.waiting} • رفض: {stats.declined} • عدد التقييمات: {stats.ratings}
      </p>
    </div>
  );
}

export default function Students() {
  const { user } = useAuth();
  const [students, setStudents] = useState(null); // null = جاري التحميل
  const [requests, setRequests] = useState([]);
  const [requestsError, setRequestsError] = useState("");
  const [cases, setCases] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);

  useEffect(
    () =>
      subscribeToClinicStudents(user.uid, setStudents, (err) =>
        setError(err.code ?? err.message)
      ),
    [user.uid]
  );
  useEffect(
    () =>
      subscribeToJoinRequests(user.uid, setRequests, (err) =>
        setRequestsError(err.code ?? err.message)
      ),
    [user.uid]
  );
  useEffect(
    () => subscribeToDoctorCasesForReport(user.uid, setCases, () => {}),
    [user.uid]
  );
  useEffect(
    () => subscribeToDoctorBookingsForReport(user.uid, setBookings, () => {}),
    [user.uid]
  );
  useEffect(
    () => subscribeToDoctorFeedback(user.uid, setFeedbacks, () => {}),
    [user.uid]
  );

  const list = useMemo(() => {
    const term = search.trim();
    return (students ?? []).filter(
      (s) =>
        !term ||
        [s.fullName, s.university, s.college].some((v) => v?.includes(term))
    );
  }, [students, search]);

  const statsOf = useMemo(() => {
    const map = new Map();
    const get = (id) => {
      if (!map.has(id)) {
        map.set(id, {
          sessions: 0,
          waiting: 0,
          declined: 0,
          casesAccepted: 0,
          ratingsSum: 0,
          ratings: 0,
          complaints: 0,
        });
      }
      return map.get(id);
    };

    bookings.forEach((b) => {
      if (!b.studentId) return;
      const s = get(b.studentId);
      if (b.status === BOOKING_STATUS.ACCEPTED) s.sessions += 1;
      if (b.status === BOOKING_STATUS.AWAITING_STUDENT) s.waiting += 1;
      if (b.status === BOOKING_STATUS.STUDENT_DECLINED) s.declined += 1;
    });
    cases.forEach((c) => {
      if (!c.assignedStudentId) return;
      const s = get(c.assignedStudentId);
      if (c.status === CASE_STATUS.ACCEPTED) s.casesAccepted += 1;
      if (c.status === CASE_STATUS.SENT) s.waiting += 1;
      if (c.status === CASE_STATUS.REJECTED) s.declined += 1;
    });
    feedbacks.forEach((f) => {
      if (!f.studentId) return;
      const s = get(f.studentId);
      if (f.rating) {
        s.ratingsSum += f.rating;
        s.ratings += 1;
      }
      if (f.type === "complaint") s.complaints += 1;
    });

    return (id) => {
      const s = get(id);
      return { ...s, avg: s.ratings ? s.ratingsSum / s.ratings : 0 };
    };
  }, [bookings, cases, feedbacks]);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">
        طلاب العيادة {students ? `(${students.length})` : ""}
      </h1>

      {requestsError && (
        <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          تعذر تحميل طلبات الانضمام ({requestsError}). اتأكد إن قواعد Firestore الجديدة اتنشرت.
        </p>
      )}

      {requests.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 font-bold text-amber-700">
            طلبات انضمام جديدة ({requests.length})
          </h2>
          <div className="flex flex-col gap-4">
            {requests.map((s) => (
              <JoinRequest key={s.id} student={s} />
            ))}
          </div>
        </section>
      )}

      <div className="relative mb-5">
        <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث بالاسم أو الجامعة أو الكلية"
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-3 text-sm outline-none focus:border-primary"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في تحميل الطلاب ({error})
        </p>
      )}
      {!error && students === null && <p className="text-slate-500">جاري التحميل...</p>}
      {students && list.length === 0 && (
        <div className="rounded-2xl bg-surface p-8 text-center text-slate-500 shadow-sm">
          مفيش طلاب مقبولين تحت عيادتك لسه.
        </div>
      )}

      <div className="flex flex-col gap-3">
        {list.map((s) => {
          const open = openId === s.id;
          const stats = statsOf(s.id);
          return (
            <div key={s.id} className="rounded-2xl bg-surface p-4 shadow-sm">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : s.id)}
                className="flex w-full items-center justify-between gap-3 text-start"
              >
                <div className="min-w-0">
                  <p className="font-bold text-slate-800">{s.fullName}</p>
                  <p className="text-sm text-slate-500">
                    {[s.university, s.college, yearLabel(s.academicYear), s.governorate]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  {stats.ratings > 0 && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-amber-700">
                      <Star size={14} className="fill-amber-400 text-amber-400" />
                      {stats.avg.toFixed(1)}
                    </span>
                  )}
                  {stats.sessions > 0 && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 size={14} />
                      {stats.sessions}
                    </span>
                  )}
                  {stats.complaints > 0 && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-red-600">
                      <MessageSquare size={14} />
                      {stats.complaints}
                    </span>
                  )}
                  <ChevronDown
                    size={18}
                    className={clsx("text-slate-400 transition-transform", open && "rotate-180")}
                  />
                </div>
              </button>

              {open && <StudentDetails student={s} stats={stats} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}