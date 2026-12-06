import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import { BOOKING_STATUS } from "../constants/bookingStatus";

const sortNewestFirst = (list) =>
  list.sort(
    (a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)
  );

// طلبات مريض معين (لحظياً)
export function subscribeToPatientBookings(patientId, onData, onError) {
  const q = query(collection(db, "bookings"), where("patientId", "==", patientId));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(sortNewestFirst(list));
    },
    onError
  );
}

// كل الطلبات (للدكتور) - الفلترة بالعيادة بتتم في الصفحة
export function subscribeToAllBookings(onData, onError) {
  return onSnapshot(
    collection(db, "bookings"),
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      onData(sortNewestFirst(list));
    },
    onError
  );
}

// طلاب عيادة الدكتور المقبولين (لحظياً)
// الطلبة القدامى من غير status بيتعاملوا كأنهم مقبولين
export function subscribeToClinicStudents(clinicId, onData, onError) {
  const q = query(collection(db, "students"), where("clinicId", "==", clinicId));
  return onSnapshot(
    q,
    (snap) =>
      onData(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((s) => (s.status ?? "approved") === "approved")
      ),
    onError
  );
}

// طلب حجز جديد: المريض بيختار العيادة والتاريخ والوقت
export function createBooking({
  patientId,
  patientName,
  phone,
  governorate,
  clinicId,
  clinicName,
  complaint,
  date,
  time,
}) {
  return addDoc(collection(db, "bookings"), {
    patientId,
    patientName,
    phone,
    governorate,
    clinicId,
    clinicName,
    complaint,
    date,
    time,
    status: BOOKING_STATUS.PENDING,
    createdAt: serverTimestamp(),
  });
}

// الدكتور يوافق ويبعت الحجز لطالب (المعاد زي ما حدده المريض)
export function sendBookingToStudent(
  id,
  { doctorId, doctorName, studentId, studentName }
) {
  return updateDoc(doc(db, "bookings", id), {
    status: BOOKING_STATUS.AWAITING_STUDENT,
    doctorId,
    doctorName,
    studentId,
    studentName,
    decidedAt: serverTimestamp(),
  });
}

// الدكتور يرفض الطلب (والسبب اختياري)
export function rejectBooking(id, { doctorId, doctorName, reason }) {
  return updateDoc(doc(db, "bookings", id), {
    status: BOOKING_STATUS.REJECTED,
    doctorId,
    doctorName,
    rejectionReason: reason || "",
    decidedAt: serverTimestamp(),
  });
}