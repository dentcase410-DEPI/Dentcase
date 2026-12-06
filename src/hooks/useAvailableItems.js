import { useEffect, useMemo, useState } from "react";
import { subscribeToStudentCases } from "../services/casesService";
import { subscribeToStudentBookings } from "../services/studentBookingsService";
import { CASE_STATUS } from "../constants/caseStatus";
import { BOOKING_STATUS } from "../constants/bookingStatus";
import { formatDate, formatTime } from "../utils/dateFormat";

const fromBooking = (b) => ({
  key: `booking_${b.id}`,
  kind: "booking",
  refId: b.id,
  badge: "حجز مريض",
  title: b.complaint || "طلب حجز",
  line1: [formatDate(b.date), formatTime(b.time)].filter(Boolean).join(" - "),
  line2: b.governorate,
  from: b.doctorName,
  to: `/student/bookings/${b.id}`,
});

const fromCase = (c) => ({
  key: `case_${c.id}`,
  kind: "case",
  refId: c.id,
  badge: "حالة",
  title: c.diagnosis || "حالة",
  line1: c.specialty,
  line2: [c.governorate, c.city].filter(Boolean).join(" - "),
  from: c.doctorName,
  to: `/student/cases/${c.id}`,
});

export default function useAvailableItems(uid) {
  const [cases, setCases] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");

  useEffect(
    () => subscribeToStudentCases(uid, setCases, (e) => setError(e.code ?? e.message)),
    [uid]
  );
  useEffect(
    () =>
      subscribeToStudentBookings(uid, setBookings, (e) =>
        setError(e.code ?? e.message)
      ),
    [uid]
  );

  const data = useMemo(() => {
    const cs = cases ?? [];
    const bs = bookings ?? [];

    // لسه ما اتقبلتش
    const available = [
      ...bs.filter((b) => b.status === BOOKING_STATUS.AWAITING_STUDENT).map(fromBooking),
      ...cs.filter((c) => c.status === CASE_STATUS.SENT).map(fromCase),
    ];

    // اتقبلت
    const mine = [
      ...bs.filter((b) => b.status === BOOKING_STATUS.ACCEPTED).map(fromBooking),
      ...cs.filter((c) => c.status === CASE_STATUS.ACCEPTED).map(fromCase),
    ];

    // رفضها الطالب
    const declined = [
      ...bs.filter((b) => b.status === BOOKING_STATUS.STUDENT_DECLINED).map(fromBooking),
      ...cs.filter((c) => c.status === CASE_STATUS.REJECTED).map(fromCase),
    ];

    return {
      available,
      mine,
      declined,
      all: [...available, ...mine],
      rejectedCount: declined.length,
    };
  }, [cases, bookings]);

  return {
    ...data,
    error,
    loading: !error && (cases === null || bookings === null),
  };
}