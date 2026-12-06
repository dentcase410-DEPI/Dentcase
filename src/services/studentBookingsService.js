import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

const startOf = (b) => `${b.date ?? ""}T${b.time ?? ""}`;

// الحجوزات اللي الدكتور بعتها للطالب (لحظياً)
export function subscribeToStudentBookings(studentId, onData, onError) {
  const q = query(collection(db, "bookings"), where("studentId", "==", studentId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => startOf(a).localeCompare(startOf(b)));
      onData(list);
    },
    onError
  );
}

// الطالب يقبل أو يرفض
export function respondToBooking(bookingId, accept) {
  return updateDoc(doc(db, "bookings", bookingId), {
    status: accept ? "accepted" : "student_declined",
    studentRespondedAt: serverTimestamp(),
  });
}

export function subscribeToBooking(id, onData, onError) {
  return onSnapshot(
    doc(db, "bookings", id),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError
  );
}