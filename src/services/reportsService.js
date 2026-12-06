import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "./firebase";

const toList = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));

function listen(name, doctorId, onData, onError) {
  const q = query(collection(db, name), where("doctorId", "==", doctorId));
  return onSnapshot(q, (snap) => onData(toList(snap)), onError);
}

export const subscribeToDoctorCasesForReport = (uid, onData, onError) =>
  listen("cases", uid, onData, onError);

export const subscribeToDoctorBookingsForReport = (uid, onData, onError) =>
  listen("bookings", uid, onData, onError);