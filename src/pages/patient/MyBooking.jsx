import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  MessageSquare,
  Plus,
  User,
  X,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import Button from "../../components/ui/Button";
import FeedbackCard from "../../components/feedback/FeedbackCard";
import FeedbackForm from "../../components/feedback/FeedbackForm";
import { ToothIcon } from "../../components/common/Logo";
import useAuth from "../../hooks/useAuth";
import { subscribeToPatientBookings } from "../../services/bookingService";
import { subscribeToPatientFeedback } from "../../services/feedbackService";
import { BOOKING_STATUS } from "../../constants/bookingStatus";
import { formatDate, formatTime, sessionPassed } from "../../utils/dateFormat";

const STATUS_UI = {
  [BOOKING_STATUS.PENDING]: {
    icon: Clock,
    title: "طلبك قيد الانتظار",
    desc: "في انتظار مراجعة الدكتور للطلب.",
    badge: "قيد الانتظار",
    color: "text-amber-700 bg-amber-50 border-amber-200",
  },
  [BOOKING_STATUS.AWAITING_STUDENT]: {
    icon: Clock,
    title: "الدكتور وافق على طلبك",
    desc: "في انتظار تأكيد الطالب، وهيظهرلك اسمه أول ما يقبل.",
    badge: "في انتظار الطالب",
    color: "text-sky-700 bg-sky-50 border-sky-200",
  },
  [BOOKING_STATUS.STUDENT_DECLINED]: {
    icon: Clock,
    title: "جاري ترتيب طالب آخر",
    desc: "الدكتور هيختار طالب تاني لطلبك.",
    badge: "قيد الترتيب",
    color: "text-amber-700 bg-amber-50 border-amber-200",
  },
  [BOOKING_STATUS.ACCEPTED]: {
    icon: CheckCircle2,
    title: "تم قبول طلبك",
    desc: "",
    badge: "مقبول",
    color: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  [BOOKING_STATUS.REJECTED]: {
    icon: XCircle,
    title: "تم رفض طلبك",
    desc: "",
    badge: "مرفوض",
    color: "text-red-700 bg-red-50 border-red-200",
  },
};

const STEPS = ["تم إرسال الطلب", "الدكتور بيراجع", "تأكيد الطالب", "تم القبول"];

// عدد الخطوات اللي خلصت لكل حالة
const DONE_STEPS = {
  [BOOKING_STATUS.PENDING]: 1,
  [BOOKING_STATUS.AWAITING_STUDENT]: 2,
  [BOOKING_STATUS.STUDENT_DECLINED]: 1,
  [BOOKING_STATUS.ACCEPTED]: 4,
  [BOOKING_STATUS.REJECTED]: 1,
};

const TIPS = [
  "احضر قبل الميعاد بعشر دقايق.",
  "خد معاك أي أشعة أو تحاليل عندك.",
  "لو في أي تغيير في ظروفك، تواصل مع العيادة.",
];

// صورة البانر: بتجرب patient-banner.png، وبعدين hero.jpg، ولو مفيش بتختفي
function BannerImage() {
  const [src, setSrc] = useState("/images/patient-banner.png");
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <img
      src={src}
      alt=""
      className="absolute bottom-0 left-0 hidden h-full w-1/2 object-cover object-center sm:block"
      onError={() => {
        if (src === "/images/patient-banner.png") setSrc("/images/hero.jpg");
        else setHidden(true);
      }}
    />
  );
}

function Stepper({ status }) {
  const rejected = status === BOOKING_STATUS.REJECTED;
  const done = DONE_STEPS[status] ?? 1;

  return (
    <div className="flex items-start" dir="rtl">
      {STEPS.map((label, i) => {
        const state =
          i < done ? "done" : i === done ? (rejected ? "failed" : "active") : "todo";
        return (
          <div key={label} className="flex flex-1 items-start last:flex-none">
            <div className="flex w-16 shrink-0 flex-col items-center text-center">
              <span
                className={clsx(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold",
                  state === "done" && "border-primary bg-primary text-white",
                  state === "active" && "border-primary bg-white text-primary",
                  state === "failed" && "border-red-500 bg-red-500 text-white",
                  state === "todo" && "border-slate-200 bg-white text-slate-400"
                )}
              >
                {state === "done" ? (
                  <Check size={16} />
                ) : state === "failed" ? (
                  <X size={16} />
                ) : (
                  i + 1
                )}
              </span>
              <span
                className={clsx(
                  "mt-1.5 text-[11px] font-semibold leading-tight",
                  state === "todo" ? "text-slate-400" : "text-slate-700"
                )}
              >
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={clsx(
                  "mt-4 h-0.5 flex-1",
                  i + 1 <= done && !rejected ? "bg-primary" : "bg-slate-200"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function BookingCard({ booking, feedback }) {
  const [formOpen, setFormOpen] = useState(false);
  const ui = STATUS_UI[booking.status] ?? STATUS_UI[BOOKING_STATUS.PENDING];
  const Icon = ui.icon;
  const accepted = booking.status === BOOKING_STATUS.ACCEPTED;
  const rejected = booking.status === BOOKING_STATUS.REJECTED;
  const hasStudent = accepted && booking.studentId;
  const passed = sessionPassed(booking);

  return (
    <div className="rounded-2xl bg-surface p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={clsx(
              "flex h-12 w-12 items-center justify-center rounded-full border",
              ui.color
            )}
          >
            <Icon size={24} />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-800">{ui.title}</h2>
            {ui.desc && <p className="text-sm text-slate-500">{ui.desc}</p>}
          </div>
        </div>
        <span
          className={clsx(
            "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold",
            ui.color
          )}
        >
          {ui.badge}
        </span>
      </div>

      {/* شريط تتبع الحالة */}
      <div className="mt-5 rounded-xl bg-slate-50 px-3 py-4">
        <Stepper status={booking.status} />
      </div>

      {booking.complaint && (
        <p className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
          <span className="font-semibold">الشكوى: </span>
          {booking.complaint}
        </p>
      )}

      {/* الميعاد: المطلوب قبل القبول، والمؤكد بعده */}
      <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
        {accepted && (
          <>
            <div className="flex items-center gap-2 text-sm text-slate-700">
              <User size={18} className="text-primary" />
              <div>
                <dt className="text-xs text-slate-500">الدكتور</dt>
                <dd className="font-semibold">{booking.doctorName}</dd>
              </div>
            </div>
            {booking.studentName && (
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <GraduationCap size={18} className="text-primary" />
                <div>
                  <dt className="text-xs text-slate-500">الطالب</dt>
                  <dd className="font-semibold">{booking.studentName}</dd>
                </div>
              </div>
            )}
          </>
        )}
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <CalendarDays size={18} className="text-primary" />
          <div>
            <dt className="text-xs text-slate-500">
              {accepted ? "التاريخ" : "التاريخ المطلوب"}
            </dt>
            <dd className="font-semibold">{formatDate(booking.date) || "—"}</dd>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <Clock size={18} className="text-primary" />
          <div>
            <dt className="text-xs text-slate-500">
              {accepted ? "الوقت" : "الوقت المطلوب"}
            </dt>
            <dd className="font-semibold">{formatTime(booking.time) || "—"}</dd>
          </div>
        </div>
      </dl>

      {rejected && booking.rejectionReason && (
        <p className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
          <span className="font-semibold">سبب الرفض: </span>
          {booking.rejectionReason}
        </p>
      )}

      {hasStudent && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          {feedback ? (
            <div>
              <p className="mb-2 text-sm font-semibold text-emerald-700">
                تم إرسال {feedback.type === "complaint" ? "شكواك" : "رأيك"}،
                ووصلت للدكتور والطالب.
              </p>
              <FeedbackCard item={feedback} showPatient={false} showStudent={false} />
            </div>
          ) : !passed ? (
            <p className="text-sm text-slate-500">
              تقدر تقيّم الطالب أو تقدّم شكوى بعد موعد الجلسة.
            </p>
          ) : formOpen ? (
            <FeedbackForm
              booking={booking}
              onDone={() => setFormOpen(false)}
              onCancel={() => setFormOpen(false)}
            />
          ) : (
            <Button variant="outline" onClick={() => setFormOpen(true)}>
              <MessageSquare size={16} />
              قيّم الطالب أو قدّم شكوى
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default function MyBooking() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState(null); // null = جاري التحميل
  const [feedbacks, setFeedbacks] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.uid) return;
    return subscribeToPatientBookings(
      user.uid,
      setBookings,
      (err) => setError(err.code ?? err.message)
    );
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) return;
    return subscribeToPatientFeedback(user.uid, setFeedbacks, () => {});
  }, [user?.uid]);

  // رأي واحد لكل حجز
  const feedbackByBooking = useMemo(
    () => Object.fromEntries(feedbacks.map((f) => [f.bookingId, f])),
    [feedbacks]
  );

  return (
    <div className="mx-auto max-w-4xl">
      {/* بانر الترحيب: النص على نص، والصورة على النص التاني */}
      <section className="relative mb-6 min-h-[14rem] overflow-hidden rounded-3xl bg-gradient-to-l from-primary-soft to-white p-6 shadow-sm sm:min-h-[20rem] sm:p-10">
        <div className="relative z-10 sm:w-1/2">
          <h1 className="text-2xl font-extrabold text-slate-800 sm:text-4xl">
            أهلاً {user?.fullName ?? ""}!
          </h1>
          <p className="mt-3 text-lg font-semibold text-slate-700">
            ابتسامتك تهمنا
          </p>
          <p className="mt-1 text-sm text-slate-500">
            تابع حالة طلبك من هنا، ولو عايز موعد جديد احجزه في دقيقة.
          </p>
          <Link
            to="/book"
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white hover:opacity-90"
          >
            <Plus size={16} />
            حجز موعد جديد
          </Link>
        </div>

        {/* أيقونة بديلة لو مفيش صورة */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/2 items-center justify-center text-primary/20 sm:flex">
          <ToothIcon size={160} />
        </div>

        {/* حطي الصورة في public/images/patient-banner.png، ولو مش موجودة بيجرب hero.jpg */}
        <BannerImage />
      </section>

      <h2 className="mb-4 text-xl font-bold text-slate-800">حالة طلب الحجز</h2>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          حصل خطأ في تحميل الطلبات ({error})
        </p>
      )}

      {!error && bookings === null && (
        <p className="text-slate-500">جاري التحميل...</p>
      )}

      {bookings?.length === 0 && (
        <div className="rounded-2xl bg-surface p-10 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary">
            <ToothIcon size={36} />
          </div>
          <p className="mb-1 font-bold text-slate-800">لسه ما حجزتش موعد</p>
          <p className="mb-5 text-sm text-slate-500">
            ابدأ بطلب حجز، والدكتور هيراجعه ويوجّهه لطالب مناسب.
          </p>
          <Link
            to="/book"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          >
            <Plus size={16} />
            احجز الآن
          </Link>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {bookings?.map((b) => (
          <BookingCard key={b.id} booking={b} feedback={feedbackByBooking[b.id]} />
        ))}
      </div>

      {bookings?.length > 0 && (
        <div className="mt-6 rounded-2xl border border-primary/10 bg-primary-soft p-5">
          <h3 className="mb-2 font-bold text-slate-800">قبل الجلسة</h3>
          <ul className="flex flex-col gap-1.5 text-sm text-slate-700">
            {TIPS.map((t) => (
              <li key={t} className="flex items-start gap-2">
                <Check size={16} className="mt-0.5 shrink-0 text-primary" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}