import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

const millis = (t) => t?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;

const toList = (snap) =>
  snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => millis(b.createdAt) - millis(a.createdAt));

function listenBy(field, uid, onData, onError) {
  const q = query(collection(db, "feedbacks"), where(field, "==", uid));
  return onSnapshot(q, (snap) => onData(toList(snap)), onError);
}

export const subscribeToPatientFeedback = (uid, onData, onError) =>
  listenBy("patientId", uid, onData, onError);

export const subscribeToStudentFeedback = (uid, onData, onError) =>
  listenBy("studentId", uid, onData, onError);

export const subscribeToDoctorFeedback = (uid, onData, onError) =>
  listenBy("doctorId", uid, onData, onError);

// رأي أو شكوى واحدة لكل حجز (رقم المستند = رقم الحجز، فمينفعش يتكرر)
export function createFeedback(booking, { type, rating, comment }) {
  const data = {
    bookingId: booking.id,
    patientId: booking.patientId,
    patientName: booking.patientName ?? "",
    studentId: booking.studentId,
    studentName: booking.studentName ?? "",
    doctorId: booking.doctorId,
    type, // "opinion" أو "complaint"
    comment,
    createdAt: serverTimestamp(),
  };
  if (rating) data.rating = rating;

  return setDoc(doc(db, "feedbacks", booking.id), data);
}